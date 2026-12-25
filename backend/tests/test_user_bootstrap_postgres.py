"""Opt-in integration tests requiring AFIP_TEST_DATABASE_URL for an isolated PostgreSQL test DB."""
from __future__ import annotations

import os
import uuid
from concurrent.futures import ThreadPoolExecutor

import pytest
from sqlalchemy import create_engine, func, select
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker

from app.database.models import User
from app.database.session import Base
from app.users.service import OnboardingAlreadyCompleted, complete_onboarding, get_or_create_user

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
