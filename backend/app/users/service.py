from dataclasses import dataclass

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth.clerk import ClerkIdentity
from app.database.models import User


@dataclass(frozen=True)
class AuthenticatedUserContext:
    identity: ClerkIdentity
    user: User


class OnboardingAlreadyCompleted(Exception):
    pass


class OnboardingIncomplete(Exception):
    pass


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


def select_onboarding_preference(db: Session, user: User, preference: str) -> User:
    locked_user = db.scalar(select(User).where(User.id == user.id).with_for_update())
    if locked_user is None:
        raise LookupError("Authenticated AFIP user no longer exists.")
    if locked_user.onboarding_completed_at is not None and locked_user.onboarding_preference != preference:
        raise OnboardingAlreadyCompleted
    if locked_user.onboarding_preference == preference:
        return locked_user
    locked_user.onboarding_preference = preference
    locked_user.onboarding_selected_at = func.now()
    db.commit()
    db.refresh(locked_user)
    return locked_user


def complete_onboarding(db: Session, user: User, preference: str) -> User:
    locked_user = db.scalar(select(User).where(User.id == user.id).with_for_update())
    if locked_user is None:
        raise LookupError("Authenticated AFIP user no longer exists.")
    if locked_user.onboarding_completed_at is not None:
        if locked_user.onboarding_preference != preference:
            raise OnboardingAlreadyCompleted
        return locked_user

    if locked_user.onboarding_preference != preference:
        locked_user.onboarding_preference = preference
        locked_user.onboarding_selected_at = func.now()
    locked_user.onboarding_completed_at = func.now()
    locked_user.active_workspace_mode = "demo" if preference == "explore_demo" else "personal"
    db.commit()
    db.refresh(locked_user)
    return locked_user


def set_active_workspace_mode(db: Session, user: User, mode: str) -> User:
    locked_user = db.scalar(select(User).where(User.id == user.id).with_for_update())
    if locked_user is None:
        raise LookupError("Authenticated AFIP user no longer exists.")
    if locked_user.onboarding_completed_at is None:
        raise OnboardingIncomplete("Onboarding must be complete before switching workspaces.")
    if locked_user.active_workspace_mode != mode:
        locked_user.active_workspace_mode = mode
        db.commit()
        db.refresh(locked_user)
    return locked_user
