from fastapi import Depends, HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.auth.clerk import ClerkIdentity, get_current_identity
from app.database.session import get_db
from app.users.service import AuthenticatedUserContext
from app.database.models import User
from sqlalchemy import select


def get_authenticated_user_context(
    identity: ClerkIdentity = Depends(get_current_identity),
    db: Session = Depends(get_db),
) -> AuthenticatedUserContext:
    try:
        user = db.scalar(select(User).where(User.clerk_user_id == identity.user_id))
    except SQLAlchemyError as error:
        raise HTTPException(status_code=503, detail="User identity lookup is temporarily unavailable.") from error
    if user is None:
        raise HTTPException(status_code=404, detail="AFIP user is not provisioned.")
    return AuthenticatedUserContext(identity=identity, user=user)
