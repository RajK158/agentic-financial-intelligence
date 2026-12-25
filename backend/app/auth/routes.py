from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.auth.clerk import ClerkIdentity, get_current_identity

router = APIRouter()


class AuthenticatedIdentityResponse(BaseModel):
    user_id: str
    session_id: str


@router.get("/auth/me", response_model=AuthenticatedIdentityResponse)
def get_authenticated_identity(
    identity: ClerkIdentity = Depends(get_current_identity),
) -> AuthenticatedIdentityResponse:
    return AuthenticatedIdentityResponse(
        user_id=identity.user_id,
        session_id=identity.session_id,
    )
