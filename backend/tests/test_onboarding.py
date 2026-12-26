from __future__ import annotations

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app import main
from app.auth import clerk as clerk_auth
from app.database.models import User
from app.database.session import Base, get_db
from tests.test_clerk_auth import make_token, make_verifier


@pytest.fixture
def onboarding_client(monkeypatch: pytest.MonkeyPatch, rsa_key) -> Iterator[tuple[TestClient, sessionmaker[Session], object]]:
    engine = create_engine("sqlite+pysqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, autoflush=False)
    verifier, _ = make_verifier(rsa_key)
    monkeypatch.setattr(clerk_auth, "get_clerk_verifier", lambda: verifier)

    def override_db():
        with factory() as db:
            yield db

    main.app.dependency_overrides[get_db] = override_db
    with TestClient(main.app) as client:
        yield client, factory, rsa_key
    main.app.dependency_overrides.clear()
    engine.dispose()


@pytest.fixture
def rsa_key():
    from cryptography.hazmat.primitives.asymmetric import rsa
    return rsa.generate_private_key(public_exponent=65537, key_size=2048)


def headers(key, clerk_id: str = "user_test_123") -> dict[str, str]:
    token = make_token(key, overrides={"sub": clerk_id})
    return {"Authorization": f"Bearer {token}"}


def test_new_user_has_initial_onboarding_state(onboarding_client):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    response = client.get("/api/v1/users/me/onboarding", headers=headers(key))
    assert response.status_code == 200
    assert response.json() == {"completed": False, "preference": None, "selected_at": None, "completed_at": None}
    workspace = client.get("/api/v1/users/me/workspace", headers=headers(key))
    assert workspace.status_code == 200
    assert workspace.json() == {"mode": "personal"}


@pytest.mark.parametrize("preference", ["connect_accounts", "import_statements", "explore_demo", "skip"])
def test_valid_selection_persists_without_claiming_financial_completion(onboarding_client, preference):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    response = client.put("/api/v1/users/me/onboarding", headers=headers(key), json={"preference": preference})
    assert response.status_code == 200
    assert response.json()["preference"] == preference
    assert response.json()["completed"] is False
    assert response.json()["completed_at"] is None
    assert response.json()["selected_at"] is not None
    assert client.get("/api/v1/users/me/onboarding", headers=headers(key)).json() == response.json()


def test_invalid_selection_is_rejected(onboarding_client):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    response = client.put("/api/v1/users/me/onboarding", headers=headers(key), json={"preference": "connect_bank_now"})
    assert response.status_code == 422


def test_onboarding_requires_authentication(onboarding_client):
    client = onboarding_client[0]
    assert client.get("/api/v1/users/me/onboarding").status_code == 401
    assert client.put("/api/v1/users/me/onboarding", json={"preference": "skip"}).status_code == 401


def test_onboarding_isolated_between_authenticated_users(onboarding_client):
    client, factory, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key, "clerk_one"))
    client.post("/api/v1/users/me/bootstrap", headers=headers(key, "clerk_two"))
    client.put("/api/v1/users/me/onboarding", headers=headers(key, "clerk_one"), json={"preference": "import_statements"})
    second = client.get("/api/v1/users/me/onboarding", headers=headers(key, "clerk_two"))
    assert second.json()["preference"] is None
    with factory() as db:
        one = db.scalar(select(User).where(User.clerk_user_id == "clerk_one"))
        two = db.scalar(select(User).where(User.clerk_user_id == "clerk_two"))
        assert one is not None and two is not None and one.id != two.id


def test_authenticated_identity_without_bootstrapped_user_is_not_found(onboarding_client):
    response = onboarding_client[0].get("/api/v1/users/me/onboarding", headers=headers(onboarding_client[2]))
    assert response.status_code == 404


def test_onboarding_lookup_database_failure_returns_503(onboarding_client):
    client, _, key = onboarding_client
    broken_engine = create_engine("sqlite+pysqlite://")
    broken_factory = sessionmaker(bind=broken_engine)

    def broken_db():
        with broken_factory() as db:
            yield db

    main.app.dependency_overrides[get_db] = broken_db
    response = client.get("/api/v1/users/me/onboarding", headers=headers(key))
    assert response.status_code == 503
    broken_engine.dispose()


def test_onboarding_update_database_failure_returns_503(onboarding_client):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    original = main.app.dependency_overrides[get_db]
    broken_engine = create_engine("sqlite+pysqlite://")
    broken_factory = sessionmaker(bind=broken_engine)

    def broken_db():
        with broken_factory() as db:
            yield db

    main.app.dependency_overrides[get_db] = broken_db
    response = client.put("/api/v1/users/me/onboarding", headers=headers(key), json={"preference": "skip"})
    assert response.status_code == 503
    main.app.dependency_overrides[get_db] = original
    broken_engine.dispose()


@pytest.mark.parametrize("preference", ["connect_accounts", "import_statements", "explore_demo", "skip"])
def test_completion_persists_each_choice_and_is_idempotent(onboarding_client, preference):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    first = client.post("/api/v1/users/me/onboarding/complete", headers=headers(key), json={"preference": preference})
    second = client.post("/api/v1/users/me/onboarding/complete", headers=headers(key), json={"preference": preference})
    assert first.status_code == second.status_code == 200
    assert first.json()["completed"] is True
    assert first.json()["preference"] == preference
    assert first.json()["completed_at"] is not None
    assert first.json() == second.json()
    workspace = client.get("/api/v1/users/me/workspace", headers=headers(key))
    expected_mode = "demo" if preference == "explore_demo" else "personal"
    assert workspace.json() == {"mode": expected_mode}


@pytest.mark.parametrize(
    ("preference", "initial_mode"),
    [
        ("explore_demo", "demo"),
        ("connect_accounts", "personal"),
        ("import_statements", "personal"),
        ("skip", "personal"),
    ],
)
def test_workspace_mode_initializes_from_completed_onboarding(onboarding_client, preference, initial_mode):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    completed = client.post(
        "/api/v1/users/me/onboarding/complete",
        headers=headers(key),
        json={"preference": preference},
    )
    assert completed.status_code == 200
    assert client.get("/api/v1/users/me/workspace", headers=headers(key)).json() == {"mode": initial_mode}


def test_workspace_switch_persists_without_changing_onboarding_history(onboarding_client):
    client, factory, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    completed = client.post(
        "/api/v1/users/me/onboarding/complete",
        headers=headers(key),
        json={"preference": "explore_demo"},
    ).json()

    switched = client.put("/api/v1/users/me/workspace", headers=headers(key), json={"mode": "personal"})
    repeated = client.put("/api/v1/users/me/workspace", headers=headers(key), json={"mode": "personal"})

    assert switched.status_code == repeated.status_code == 200
    assert switched.json() == repeated.json() == {"mode": "personal"}
    assert client.get("/api/v1/users/me/workspace", headers=headers(key)).json() == {"mode": "personal"}
    after = client.get("/api/v1/users/me/onboarding", headers=headers(key)).json()
    assert after["preference"] == "explore_demo"
    assert after["completed_at"] == completed["completed_at"]
    with factory() as db:
        user = db.scalar(select(User).where(User.clerk_user_id == "user_test_123"))
        assert user is not None
        assert user.active_workspace_mode == "personal"
        assert user.onboarding_preference == "explore_demo"
        assert user.onboarding_completed_at.isoformat().replace("+00:00", "") == completed["completed_at"].replace("+00:00", "")


def test_workspace_mode_rejects_invalid_values_and_extra_ownership_fields(onboarding_client):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    client.post("/api/v1/users/me/onboarding/complete", headers=headers(key), json={"preference": "skip"})
    invalid = client.put("/api/v1/users/me/workspace", headers=headers(key), json={"mode": "test"})
    extra = client.put(
        "/api/v1/users/me/workspace",
        headers=headers(key),
        json={"mode": "demo", "user_id": "another-user"},
    )
    assert invalid.status_code == extra.status_code == 422


def test_workspace_mode_requires_authentication(onboarding_client):
    client = onboarding_client[0]
    assert client.get("/api/v1/users/me/workspace").status_code == 401
    assert client.put("/api/v1/users/me/workspace", json={"mode": "demo"}).status_code == 401


def test_workspace_switch_requires_completed_onboarding(onboarding_client):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    response = client.put("/api/v1/users/me/workspace", headers=headers(key), json={"mode": "demo"})
    assert response.status_code == 409


def test_workspace_mode_isolated_between_authenticated_users(onboarding_client):
    client, factory, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key, "clerk_one"))
    client.post("/api/v1/users/me/bootstrap", headers=headers(key, "clerk_two"))
    client.post(
        "/api/v1/users/me/onboarding/complete",
        headers=headers(key, "clerk_one"),
        json={"preference": "explore_demo"},
    )
    changed = client.put("/api/v1/users/me/workspace", headers=headers(key, "clerk_one"), json={"mode": "personal"})
    other = client.get("/api/v1/users/me/workspace", headers=headers(key, "clerk_two"))
    assert changed.status_code == 200
    assert other.json() == {"mode": "personal"}
    with factory() as db:
        one = db.scalar(select(User).where(User.clerk_user_id == "clerk_one"))
        two = db.scalar(select(User).where(User.clerk_user_id == "clerk_two"))
        assert one is not None and two is not None
        assert one.active_workspace_mode == "personal"
        assert two.active_workspace_mode == "personal"


def test_workspace_database_failure_returns_503(onboarding_client):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    client.post("/api/v1/users/me/onboarding/complete", headers=headers(key), json={"preference": "skip"})
    original = main.app.dependency_overrides[get_db]
    broken_engine = create_engine("sqlite+pysqlite://")
    broken_factory = sessionmaker(bind=broken_engine)

    def broken_db():
        with broken_factory() as db:
            yield db

    main.app.dependency_overrides[get_db] = broken_db
    read = client.get("/api/v1/users/me/workspace", headers=headers(key))
    update = client.put("/api/v1/users/me/workspace", headers=headers(key), json={"mode": "demo"})
    assert read.status_code == update.status_code == 503
    main.app.dependency_overrides[get_db] = original
    broken_engine.dispose()


def test_completion_rejects_invalid_or_client_owned_identity(onboarding_client):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    invalid = client.post("/api/v1/users/me/onboarding/complete", headers=headers(key), json={"preference": "none", "user_id": "another-user"})
    assert invalid.status_code == 422
    extra = client.post("/api/v1/users/me/onboarding/complete", headers=headers(key), json={"preference": "skip", "user_id": "another-user"})
    assert extra.status_code == 422


def test_completion_requires_authentication(onboarding_client):
    response = onboarding_client[0].post("/api/v1/users/me/onboarding/complete", json={"preference": "skip"})
    assert response.status_code == 401


def test_users_cannot_change_completed_workspace_mode(onboarding_client):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    complete = client.post("/api/v1/users/me/onboarding/complete", headers=headers(key), json={"preference": "explore_demo"})
    changed_selection = client.put("/api/v1/users/me/onboarding", headers=headers(key), json={"preference": "skip"})
    changed_completion = client.post("/api/v1/users/me/onboarding/complete", headers=headers(key), json={"preference": "skip"})
    assert complete.status_code == 200
    assert changed_selection.status_code == changed_completion.status_code == 409
    assert client.get("/api/v1/users/me/onboarding", headers=headers(key)).json()["preference"] == "explore_demo"


def test_completion_is_isolated_between_users(onboarding_client):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key, "clerk_one"))
    client.post("/api/v1/users/me/bootstrap", headers=headers(key, "clerk_two"))
    client.post("/api/v1/users/me/onboarding/complete", headers=headers(key, "clerk_one"), json={"preference": "explore_demo"})
    other = client.get("/api/v1/users/me/onboarding", headers=headers(key, "clerk_two"))
    assert other.json()["completed"] is False
    assert other.json()["preference"] is None


def test_completion_database_failure_returns_503(onboarding_client):
    client, _, key = onboarding_client
    client.post("/api/v1/users/me/bootstrap", headers=headers(key))
    original = main.app.dependency_overrides[get_db]
    broken_engine = create_engine("sqlite+pysqlite://")
    broken_factory = sessionmaker(bind=broken_engine)

    def broken_db():
        with broken_factory() as db:
            yield db

    main.app.dependency_overrides[get_db] = broken_db
    response = client.post("/api/v1/users/me/onboarding/complete", headers=headers(key), json={"preference": "skip"})
    assert response.status_code == 503
    main.app.dependency_overrides[get_db] = original
    broken_engine.dispose()
