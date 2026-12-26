"""Opt-in integration tests requiring AFIP_TEST_DATABASE_URL for an isolated PostgreSQL test DB."""
from __future__ import annotations

import os
import uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from alembic import command
from alembic.config import Config
import pytest
from sqlalchemy import create_engine, func, select, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker

from app.database.models import User
from app.database.session import Base
from app.users.service import (
    OnboardingAlreadyCompleted,
    complete_onboarding,
    get_or_create_user,
    set_active_workspace_mode,
)

DATABASE_URL = os.environ.get("AFIP_TEST_DATABASE_URL")
pytestmark = pytest.mark.skipif(not DATABASE_URL, reason="Set AFIP_TEST_DATABASE_URL to an isolated PostgreSQL test database")


@pytest.fixture
def postgres_session_factory():
    assert DATABASE_URL is not None
    url = make_url(DATABASE_URL)
    if not url.drivername.startswith("postgresql") or "test" not in (url.database or "").lower():
        pytest.fail("AFIP_TEST_DATABASE_URL must target a PostgreSQL database with 'test' in its name")

    schema = f"afip_test_{uuid.uuid4().hex}"
    admin_engine = create_engine(DATABASE_URL, pool_pre_ping=True)
    with admin_engine.begin() as connection:
        connection.exec_driver_sql(f'CREATE SCHEMA "{schema}"')
    engine = create_engine(DATABASE_URL, pool_pre_ping=True, connect_args={"options": f"-csearch_path={schema}"})
    try:
        Base.metadata.create_all(engine)
        yield sessionmaker(bind=engine, expire_on_commit=False)
    finally:
        Base.metadata.drop_all(engine)
        engine.dispose()
        with admin_engine.begin() as connection:
            connection.exec_driver_sql(f'DROP SCHEMA "{schema}" CASCADE')
        admin_engine.dispose()


def test_postgres_repeated_provisioning_is_idempotent(postgres_session_factory):
    clerk_id = f"clerk_{uuid.uuid4().hex}"
    with postgres_session_factory() as db:
        first = get_or_create_user(db, clerk_id)
        first_id = first.id
    with postgres_session_factory() as db:
        second = get_or_create_user(db, clerk_id)
        assert second.id == first_id
        assert db.scalar(select(func.count()).select_from(User)) == 1


def test_postgres_concurrent_provisioning_returns_one_user(postgres_session_factory):
    clerk_id = f"clerk_{uuid.uuid4().hex}"

    def provision(_: int):
        with postgres_session_factory() as db:
            return get_or_create_user(db, clerk_id).id

    with ThreadPoolExecutor(max_workers=8) as workers:
        ids = list(workers.map(provision, range(24)))
    assert len(set(ids)) == 1
    with postgres_session_factory() as db:
        assert db.scalar(select(func.count()).select_from(User)) == 1


def test_postgres_concurrent_completion_is_idempotent(postgres_session_factory):
    clerk_id = f"clerk_{uuid.uuid4().hex}"
    with postgres_session_factory() as db:
        user = get_or_create_user(db, clerk_id)
        internal_id = user.id

    def complete(_: int):
        with postgres_session_factory() as db:
            user = db.scalar(select(User).where(User.id == internal_id))
            assert user is not None
            result = complete_onboarding(db, user, "explore_demo")
            return result.id, result.onboarding_preference, result.onboarding_completed_at

    with ThreadPoolExecutor(max_workers=8) as workers:
        results = list(workers.map(complete, range(24)))
    assert len({item[0] for item in results}) == 1
    assert all(item[1] == "explore_demo" and item[2] is not None for item in results)


def test_postgres_concurrent_different_completion_choices_cannot_overwrite(postgres_session_factory):
    clerk_id = f"clerk_{uuid.uuid4().hex}"
    with postgres_session_factory() as db:
        user = get_or_create_user(db, clerk_id)
        internal_id = user.id

    def complete(preference: str):
        with postgres_session_factory() as db:
            user = db.scalar(select(User).where(User.id == internal_id))
            assert user is not None
            try:
                result = complete_onboarding(db, user, preference)
                return result.onboarding_preference
            except OnboardingAlreadyCompleted:
                return "conflict"

    with ThreadPoolExecutor(max_workers=2) as workers:
        results = list(workers.map(complete, ["explore_demo", "skip"]))
    assert results.count("conflict") == 1
    committed = {value for value in results if value != "conflict"}
    with postgres_session_factory() as db:
        user = db.scalar(select(User).where(User.id == internal_id))
        assert user is not None
        assert user.onboarding_completed_at is not None
        assert user.onboarding_preference in {"explore_demo", "skip"}
        assert user.onboarding_preference in committed


def test_postgres_concurrent_workspace_updates_remain_valid_and_persistent(postgres_session_factory):
    clerk_id = f"clerk_{uuid.uuid4().hex}"
    with postgres_session_factory() as db:
        user = get_or_create_user(db, clerk_id)
        user = complete_onboarding(db, user, "explore_demo")
        internal_id = user.id

    def switch(mode: str):
        with postgres_session_factory() as db:
            user = db.scalar(select(User).where(User.id == internal_id))
            assert user is not None
            return set_active_workspace_mode(db, user, mode).active_workspace_mode

    requested = ["personal", "demo"] * 12
    with ThreadPoolExecutor(max_workers=8) as workers:
        results = list(workers.map(switch, requested))

    assert set(results) <= {"demo", "personal"}
    with postgres_session_factory() as db:
        user = db.scalar(select(User).where(User.id == internal_id))
        assert user is not None
        assert user.active_workspace_mode in {"demo", "personal"}
        assert user.onboarding_preference == "explore_demo"
        assert user.onboarding_completed_at is not None


def test_postgres_workspace_migration_backfills_only_test_schema(monkeypatch: pytest.MonkeyPatch):
    """Run the migration in a temporary schema in afip_test, then drop it."""
    assert DATABASE_URL is not None
    root_url = make_url(DATABASE_URL)
    if not root_url.drivername.startswith("postgresql") or "test" not in (root_url.database or "").lower():
        pytest.fail("AFIP_TEST_DATABASE_URL must target an isolated PostgreSQL database with 'test' in its name")

    schema = f"afip_migration_test_{uuid.uuid4().hex}"
    admin_engine = create_engine(DATABASE_URL, pool_pre_ping=True)
    with admin_engine.begin() as connection:
        connection.exec_driver_sql(f'CREATE SCHEMA "{schema}"')

    isolated_url = root_url.update_query_dict({"options": f"-csearch_path={schema}"})
    migration_engine = create_engine(isolated_url, pool_pre_ping=True)
    backend_root = Path(__file__).resolve().parents[1]
    config = Config(str(backend_root / "alembic.ini"))
    config.set_main_option("script_location", str(backend_root / "migrations"))
    monkeypatch.setenv("AFIP_TEST_DATABASE_URL", isolated_url.render_as_string(hide_password=False))

    try:
        command.upgrade(config, "20261226_0002")
        legacy_users = [
            ("complete_demo", "explore_demo", True, "demo"),
            ("complete_connect", "connect_accounts", True, "personal"),
            ("complete_import", "import_statements", True, "personal"),
            ("complete_skip", "skip", True, "personal"),
            ("incomplete_demo_choice", "explore_demo", False, "personal"),
            ("incomplete_empty", None, False, "personal"),
        ]
        with migration_engine.begin() as connection:
            for clerk_id, preference, completed, _ in legacy_users:
                completed_at = "2026-12-24 12:00:00+00" if completed else None
                connection.execute(
                    text(
                        "INSERT INTO users (id, clerk_user_id, onboarding_preference, "
                        "onboarding_selected_at, onboarding_completed_at) "
                        "VALUES (:id, :clerk_id, :preference, :selected_at, :completed_at)"
                    ),
                    {
                        "id": uuid.uuid4(),
                        "clerk_id": f"migration_{clerk_id}",
                        "preference": preference,
                        "selected_at": "2026-12-20 12:00:00+00" if preference else None,
                        "completed_at": completed_at,
                    },
                )

        command.upgrade(config, "head")
        with migration_engine.connect() as connection:
            rows = connection.execute(
                text("SELECT clerk_user_id, active_workspace_mode FROM users")
            ).all()
        actual = {clerk_id.removeprefix("migration_"): mode for clerk_id, mode in rows}
        assert actual == {entry[0]: entry[3] for entry in legacy_users}
    finally:
        migration_engine.dispose()
        with admin_engine.begin() as connection:
            connection.exec_driver_sql(f'DROP SCHEMA "{schema}" CASCADE')
        admin_engine.dispose()
