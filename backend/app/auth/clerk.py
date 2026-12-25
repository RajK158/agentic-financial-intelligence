from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from urllib.parse import urlsplit

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient
from jwt.exceptions import PyJWKClientConnectionError, PyJWKClientError

from app.config.settings import Settings, settings

EXPECTED_ALGORITHM = "RS256"
CLOCK_SKEW_SECONDS = 5
REQUIRED_CLAIMS = ("exp", "nbf", "iat", "iss", "sub", "sid", "azp")


class ClerkAuthenticationConfigurationError(Exception):
    """Raised when trusted Clerk verification settings are missing or invalid."""


class ClerkTokenVerificationError(Exception):
    """Raised when a token is malformed, invalid, or not eligible for access."""


class ClerkJwksUnavailableError(Exception):
    """Raised when Clerk's public signing keys cannot be retrieved."""


@dataclass(frozen=True, slots=True)
class ClerkIdentity:
    user_id: str
    session_id: str


def _normalize_https_origin(value: str, *, label: str) -> str:
    candidate = value.strip().rstrip("/")
    try:
        parsed = urlsplit(candidate)
        port = parsed.port
    except ValueError as error:
        raise ClerkAuthenticationConfigurationError(f"Invalid {label}.") from error

    if (
        parsed.scheme.lower() not in {"http", "https"}
        or not parsed.hostname
        or parsed.username is not None
        or parsed.password is not None
        or parsed.path not in {"", "/"}
        or parsed.query
        or parsed.fragment
    ):
        raise ClerkAuthenticationConfigurationError(f"Invalid {label}.")

    host = parsed.hostname.lower()
    if ":" in host:
        host = f"[{host}]"
    scheme = parsed.scheme.lower()
    if label == "Clerk issuer" and scheme != "https":
        raise ClerkAuthenticationConfigurationError("The Clerk issuer must use HTTPS.")
    default_port = 443 if scheme == "https" else 80
    netloc = f"{host}:{port}" if port is not None and port != default_port else host
    return f"{scheme}://{netloc}"


def _authorized_origins(raw_origins: str) -> frozenset[str]:
    origins = {
        _normalize_https_origin(origin, label="authorized frontend origin")
        for origin in raw_origins.split(",")
        if origin.strip()
    }
    if not origins:
        raise ClerkAuthenticationConfigurationError(
            "At least one authorized frontend origin must be configured."
        )
    return frozenset(origins)


class ClerkTokenVerifier:
    """Verifies Clerk session JWTs against the instance's rotating JWKS."""

    def __init__(self, config: Settings, jwks_client: PyJWKClient | None = None) -> None:
        issuer = config.clerk_issuer or ""
        if not issuer.strip():
            raise ClerkAuthenticationConfigurationError("The Clerk issuer is not configured.")

        self.issuer = _normalize_https_origin(issuer, label="Clerk issuer")
        self.authorized_origins = _authorized_origins(config.clerk_authorized_origins)
        self.audience = (config.clerk_audience or "").strip() or None

        jwks_uri = f"{self.issuer}/.well-known/jwks.json"
        self._jwks_client = jwks_client or PyJWKClient(
            jwks_uri,
            cache_keys=False,
            cache_jwk_set=True,
            lifespan=config.clerk_jwks_cache_seconds,
            timeout=config.clerk_jwks_timeout_seconds,
        )

    def verify(self, token: str) -> ClerkIdentity:
        try:
            header = jwt.get_unverified_header(token)
        except jwt.PyJWTError as error:
            raise ClerkTokenVerificationError from error

        if header.get("alg") != EXPECTED_ALGORITHM:
            raise ClerkTokenVerificationError("Unexpected signing algorithm.")

        key_id = header.get("kid")
        if not isinstance(key_id, str) or not key_id:
            raise ClerkTokenVerificationError("Token is missing a signing key ID.")

        try:
            signing_key = self._jwks_client.get_signing_key(key_id)
        except PyJWKClientConnectionError as error:
            raise ClerkJwksUnavailableError from error
        except PyJWKClientError as error:
            if str(error).startswith("Unable to find a signing key that matches:"):
                raise ClerkTokenVerificationError from error
            raise ClerkJwksUnavailableError from error
        except jwt.PyJWTError as error:
            raise ClerkJwksUnavailableError from error

        if signing_key.key_type != "RSA":
            raise ClerkTokenVerificationError("Unexpected signing key type.")
        if signing_key.algorithm_name not in {None, EXPECTED_ALGORITHM}:
            raise ClerkTokenVerificationError("Unexpected signing key algorithm.")

        options: dict[str, object] = {
            "require": list(REQUIRED_CLAIMS),
            "verify_aud": self.audience is not None,
        }
        if self.audience is not None:
            options["require"] = [*REQUIRED_CLAIMS, "aud"]

        try:
            claims = jwt.decode(
                token,
                signing_key.key,
                algorithms=[EXPECTED_ALGORITHM],
                issuer=self.issuer,
                audience=self.audience,
                options=options,
                leeway=CLOCK_SKEW_SECONDS,
            )
        except jwt.PyJWTError as error:
            raise ClerkTokenVerificationError from error

        user_id = claims.get("sub")
        session_id = claims.get("sid")
        authorized_party = claims.get("azp")
        if not isinstance(user_id, str) or not user_id.strip():
            raise ClerkTokenVerificationError("Token has no valid user subject.")
        if not isinstance(session_id, str) or not session_id.strip():
            raise ClerkTokenVerificationError("Token has no valid session identity.")
        if not isinstance(authorized_party, str) or authorized_party not in self.authorized_origins:
            raise ClerkTokenVerificationError("Token was issued to an unauthorized origin.")

        session_status = claims.get("sts")
        if session_status is not None and session_status != "active":
            raise ClerkTokenVerificationError("Session is not eligible for access.")

        return ClerkIdentity(user_id=user_id, session_id=session_id)


@lru_cache(maxsize=1)
def get_clerk_verifier() -> ClerkTokenVerifier:
    return ClerkTokenVerifier(settings)


bearer_scheme = HTTPBearer(auto_error=False, bearerFormat="JWT")


def _unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or missing authentication credentials.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_identity(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> ClerkIdentity:
    try:
        verifier = get_clerk_verifier()
    except ClerkAuthenticationConfigurationError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is not configured.",
        ) from error

    if credentials is None or credentials.scheme.lower() != "bearer" or not credentials.credentials:
        raise _unauthorized()

    try:
        return verifier.verify(credentials.credentials)
    except ClerkJwksUnavailableError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication keys are temporarily unavailable.",
            headers={"Retry-After": "5"},
        ) from error
    except ClerkTokenVerificationError as error:
        raise _unauthorized() from error
