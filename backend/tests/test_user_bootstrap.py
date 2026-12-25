from __future__ import annotations

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app import main
from app.auth import clerk as clerk_auth
from app.database.models import User
from app.database.session import Base, get_db
from tests.test_clerk_auth import make_token, make_verifier


@pytest.fixture
def user_client(monkeypatch: pytest.MonkeyPatch, rsa_key) -> Iterator[tuple[TestClient, sessionmaker[Session], object]]:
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


def provision(client: TestClient, key, identity: str = "user_test_123"):
    token = make_token(key, overrides={"sub": identity})
    return client.post("/api/v1/users/me/bootstrap", headers={"Authorization": f"Bearer {token}"})


def test_bootstrap_creates_and_reuses_user(user_client):
    client, factory, key = user_client
    first = provision(client, key)
    second = provision(client, key)
    assert first.status_code == second.status_code == 200
    assert first.json() == second.json()
    with factory() as db:
        assert db.scalar(select(func.count()).select_from(User)) == 1


def test_distinct_clerk_identities_get_distinct_internal_ids(user_client):
    client, _, key = user_client
    first = provision(client, key, "user_one")
    second = provision(client, key, "user_two")
    assert first.status_code == second.status_code == 200
    assert first.json()["id"] != second.json()["id"]


def test_bootstrap_rejects_missing_authentication(user_client):
    response = user_client[0].post("/api/v1/users/me/bootstrap")
    assert response.status_code == 401


def test_bootstrap_returns_service_unavailable_on_database_failure(user_client):
    client, _, key = user_client
    engine = create_engine("sqlite+pysqlite://")
    broken_factory = sessionmaker(bind=engine)

    def broken_db():
        with broken_factory() as db:
            yield db

    main.app.dependency_overrides[get_db] = broken_db
    response = provision(client, key)
    assert response.status_code == 503
    engine.dispose()
