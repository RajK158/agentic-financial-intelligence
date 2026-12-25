from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.auth.clerk import ClerkIdentity, get_current_identity
from app.database.session import get_db
from app.users.service import get_or_create_user

router = APIRouter()


class UserBootstrapResponse(BaseModel):
    id: UUID


@router.post("/users/me/bootstrap", response_model=UserBootstrapResponse)
def bootstrap_user(
    identity: ClerkIdentity = Depends(get_current_identity),
    db: Session = Depends(get_db),
) -> UserBootstrapResponse:
    try:
        user = get_or_create_user(db, identity.user_id)
    except SQLAlchemyError as error:
        raise HTTPException(status_code=503, detail="User provisioning is temporarily unavailable.") from error
    return UserBootstrapResponse(id=user.id)
