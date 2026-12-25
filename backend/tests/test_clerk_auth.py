from __future__ import annotations

import json
import time
from collections.abc import Iterator
from typing import Any

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient
from jwt import PyJWKClient
from jwt.exceptions import PyJWKClientConnectionError

from app import main
from app.auth import clerk as clerk_auth
from app.auth.clerk import ClerkTokenVerifier
from app.config.settings import Settings

ISSUER = "https://afip-test.clerk.accounts.dev"
ORIGIN = "http://localhost:3000"
USER_ID = "user_test_123"
SESSION_ID = "sess_test_123"
KEY_ID = "test-signing-key"


class MockJwksClient(PyJWKClient):
    """Use queued in-memory JWKS responses while exercising PyJWKClient parsing."""

    def __init__(self, responses: list[dict[str, Any] | Exception]) -> None:
        super().__init__(
            f"{ISSUER}/.well-known/jwks.json",
            cache_keys=False,
            cache_jwk_set=True,
            lifespan=300,
            timeout=0.1,
        )
        self.responses = responses
        self.fetch_count = 0

    def fetch_data(self) -> dict[str, Any]:
        index = min(self.fetch_count, len(self.responses) - 1)
        self.fetch_count += 1
        response = self.responses[index]
        if isinstance(response, Exception):
            raise response
        return response


@pytest.fixture(scope="module")
def rsa_key() -> rsa.RSAPrivateKey:
    return rsa.generate_private_key(public_exponent=65537, key_size=2048)


def jwk_for(key: rsa.RSAPrivateKey, kid: str = KEY_ID) -> dict[str, Any]:
    jwk = json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(key.public_key()))
    jwk.update({"kid": kid, "use": "sig", "alg": "RS256"})
    return jwk


def make_jwks(*keys: dict[str, Any]) -> dict[str, Any]:
    return {"keys": list(keys)}


def make_verifier(
    key: rsa.RSAPrivateKey,
    *,
    jwks_responses: list[dict[str, Any] | Exception] | None = None,
    audience: str | None = None,
) -> tuple[ClerkTokenVerifier, MockJwksClient]:
    jwks_client = MockJwksClient(jwks_responses or [make_jwks(jwk_for(key))])
    config = Settings(
        postgres_password="test-only-postgres-password",
        clerk_issuer=ISSUER,
        clerk_authorized_origins=ORIGIN,
        clerk_audience=audience,
    )
    return ClerkTokenVerifier(config, jwks_client=jwks_client), jwks_client


def make_token(
    key: rsa.RSAPrivateKey,
    *,
    overrides: dict[str, Any] | None = None,
    omit: tuple[str, ...] = (),
    kid: str = KEY_ID,
) -> str:
    now = int(time.time())
    claims: dict[str, Any] = {
        "iss": ISSUER,
        "sub": USER_ID,
        "sid": SESSION_ID,
        "azp": ORIGIN,
        "iat": now - 10,
        "nbf": now - 10,
        "exp": now + 300,
        "v": 2,
    }
    if overrides:
        claims.update(overrides)
    for claim in omit:
        claims.pop(claim, None)
    return jwt.encode(claims, key, algorithm="RS256", headers={"kid": kid})


@pytest.fixture
def auth_client(
    monkeypatch: pytest.MonkeyPatch,
    rsa_key: rsa.RSAPrivateKey,
) -> Iterator[tuple[TestClient, ClerkTokenVerifier, MockJwksClient]]:
    verifier, jwks_client = make_verifier(rsa_key)
    monkeypatch.setattr(clerk_auth, "get_clerk_verifier", lambda: verifier)
    with TestClient(main.app) as client:
        yield client, verifier, jwks_client


def get_me(client: TestClient, token: str | None = None):
    headers = {"Authorization": f"Bearer {token}"} if token is not None else None
    return client.get("/api/v1/auth/me", headers=headers)


def test_valid_signed_token_returns_only_verified_identity(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    rsa_key: rsa.RSAPrivateKey,
) -> None:
    client, _, _ = auth_client

    response = get_me(client, make_token(rsa_key))

    assert response.status_code == 200
    assert response.json() == {"user_id": USER_ID, "session_id": SESSION_ID}


def test_missing_token_is_rejected(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
) -> None:
    client, _, _ = auth_client

    response = get_me(client)

    assert response.status_code == 401
    assert response.headers["www-authenticate"] == "Bearer"


def test_malformed_token_is_rejected(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
) -> None:
    client, _, _ = auth_client

    response = get_me(client, "not.a.jwt")

    assert response.status_code == 401


def test_expired_token_is_rejected(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    rsa_key: rsa.RSAPrivateKey,
) -> None:
    client, _, _ = auth_client
    now = int(time.time())
    token = make_token(rsa_key, overrides={"exp": now - 60, "nbf": now - 120})

    assert get_me(client, token).status_code == 401


def test_not_yet_valid_token_is_rejected(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    rsa_key: rsa.RSAPrivateKey,
) -> None:
    client, _, _ = auth_client
    now = int(time.time())
    token = make_token(rsa_key, overrides={"nbf": now + 60})

    assert get_me(client, token).status_code == 401


def test_invalid_signature_is_rejected(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
) -> None:
    client, _, _ = auth_client
    other_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)

    assert get_me(client, make_token(other_key)).status_code == 401


def test_incorrect_issuer_is_rejected(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    rsa_key: rsa.RSAPrivateKey,
) -> None:
    client, _, _ = auth_client

    token = make_token(rsa_key, overrides={"iss": "https://untrusted.example"})

    assert get_me(client, token).status_code == 401


def test_unauthorized_origin_is_rejected(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    rsa_key: rsa.RSAPrivateKey,
) -> None:
    client, _, _ = auth_client

    token = make_token(rsa_key, overrides={"azp": "https://untrusted.example"})

    assert get_me(client, token).status_code == 401


@pytest.mark.parametrize("claim", ("sid", "sub", "azp", "exp", "nbf", "iat"))
def test_missing_required_claim_is_rejected(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    rsa_key: rsa.RSAPrivateKey,
    claim: str,
) -> None:
    client, _, _ = auth_client

    assert get_me(client, make_token(rsa_key, omit=(claim,))).status_code == 401


def test_pending_session_is_rejected(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    rsa_key: rsa.RSAPrivateKey,
) -> None:
    client, _, _ = auth_client

    token = make_token(rsa_key, overrides={"sts": "pending"})

    assert get_me(client, token).status_code == 401


def test_unknown_session_status_is_rejected(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    rsa_key: rsa.RSAPrivateKey,
) -> None:
    client, _, _ = auth_client

    token = make_token(rsa_key, overrides={"sts": "revoked"})

    assert get_me(client, token).status_code == 401


def test_unexpected_algorithm_is_rejected(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    rsa_key: rsa.RSAPrivateKey,
) -> None:
    client, _, _ = auth_client
    token = jwt.encode(
        {
            "iss": ISSUER,
            "sub": USER_ID,
            "sid": SESSION_ID,
            "azp": ORIGIN,
            "iat": int(time.time()) - 10,
            "nbf": int(time.time()) - 10,
            "exp": int(time.time()) + 300,
        },
        "test-secret-key-with-at-least-32-bytes",
        algorithm="HS256",
        headers={"kid": KEY_ID},
    )

    assert get_me(client, token).status_code == 401


def test_audience_is_validated_when_configured(rsa_key: rsa.RSAPrivateKey) -> None:
    verifier, _ = make_verifier(rsa_key, audience="afip-api")
    valid_token = make_token(rsa_key, overrides={"aud": "afip-api"})
    invalid_token = make_token(rsa_key, overrides={"aud": "another-api"})

    assert verifier.verify(valid_token).user_id == USER_ID
    with pytest.raises(clerk_auth.ClerkTokenVerificationError):
        verifier.verify(invalid_token)


def test_unknown_signing_key_refreshes_mocked_jwks(rsa_key: rsa.RSAPrivateKey) -> None:
    rotated_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    rotated_kid = "rotated-signing-key"
    responses = [make_jwks(jwk_for(rsa_key)), make_jwks(jwk_for(rotated_key, rotated_kid))]
    verifier, jwks_client = make_verifier(
        rotated_key,
        jwks_responses=responses,
    )

    identity = verifier.verify(make_token(rotated_key, kid=rotated_kid))

    assert identity.user_id == USER_ID
    assert jwks_client.fetch_count == 2


def test_unrecognized_signing_key_is_rejected(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    rsa_key: rsa.RSAPrivateKey,
) -> None:
    client, _, _ = auth_client

    response = get_me(client, make_token(rsa_key, kid="unrecognized-key"))

    assert response.status_code == 401


def test_jwks_retrieval_failure_returns_service_unavailable(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    monkeypatch: pytest.MonkeyPatch,
    rsa_key: rsa.RSAPrivateKey,
) -> None:
    client, _, _ = auth_client
    verifier, failed_client = make_verifier(
        rsa_key,
        jwks_responses=[PyJWKClientConnectionError("mocked JWKS outage")],
    )
    monkeypatch.setattr(clerk_auth, "get_clerk_verifier", lambda: verifier)

    response = get_me(client, make_token(rsa_key))

    assert failed_client.fetch_count == 1
    assert response.status_code == 503
    assert response.headers["retry-after"] == "5"


def test_malformed_jwks_returns_service_unavailable(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    monkeypatch: pytest.MonkeyPatch,
    rsa_key: rsa.RSAPrivateKey,
) -> None:
    client, _, _ = auth_client
    verifier, _ = make_verifier(rsa_key, jwks_responses=[{"unexpected": "payload"}])
    monkeypatch.setattr(clerk_auth, "get_clerk_verifier", lambda: verifier)

    response = get_me(client, make_token(rsa_key))

    assert response.status_code == 503


def test_missing_auth_configuration_fails_closed(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    client, _, _ = auth_client

    def configuration_error() -> ClerkTokenVerifier:
        raise clerk_auth.ClerkAuthenticationConfigurationError("missing issuer")

    monkeypatch.setattr(clerk_auth, "get_clerk_verifier", configuration_error)

    assert get_me(client).status_code == 503


def test_health_routes_remain_public(
    auth_client: tuple[TestClient, ClerkTokenVerifier, MockJwksClient],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    client, _, _ = auth_client

    class HealthyConnection:
        def __enter__(self) -> HealthyConnection:
            return self

        def __exit__(self, *_: object) -> None:
            return None

        def execute(self, *_: object) -> None:
            return None

    monkeypatch.setattr(main.engine, "connect", lambda: HealthyConnection())
    monkeypatch.setattr(main.redis_client, "ping", lambda: True)

    assert client.get("/health/live").status_code == 200
    ready_response = client.get("/health/ready")
    assert ready_response.status_code == 200
    assert ready_response.json()["status"] == "ready"
