from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database.models import User


def get_or_create_user(db: Session, clerk_user_id: str) -> User:
    user = db.scalar(select(User).where(User.clerk_user_id == clerk_user_id))
    if user is not None:
        return user

    user = User(clerk_user_id=clerk_user_id)
    db.add(user)
    try:
        db.commit()
        db.refresh(user)
        return user
    except IntegrityError:
        db.rollback()
        user = db.scalar(select(User).where(User.clerk_user_id == clerk_user_id))
        if user is None:
            raise
        return user
