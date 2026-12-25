from datetime import datetime
from enum import StrEnum

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.users.dependencies import get_authenticated_user_context
from app.users.service import (
    AuthenticatedUserContext,
    OnboardingAlreadyCompleted,
    complete_onboarding,
    select_onboarding_preference,
)
from app.database.models import User

router = APIRouter()


class OnboardingPreference(StrEnum):
    connect_accounts = "connect_accounts"
    import_statements = "import_statements"
    explore_demo = "explore_demo"
    skip = "skip"


class OnboardingSelectionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    preference: OnboardingPreference


class OnboardingStateResponse(BaseModel):
    completed: bool
    preference: OnboardingPreference | None
    selected_at: datetime | None
    completed_at: datetime | None


def state_response(user: User) -> OnboardingStateResponse:
    return OnboardingStateResponse(
        completed=user.onboarding_completed_at is not None,
        preference=user.onboarding_preference,
        selected_at=user.onboarding_selected_at,
        completed_at=user.onboarding_completed_at,
    )


@router.get("/users/me/onboarding", response_model=OnboardingStateResponse)
def get_onboarding_state(
    context: AuthenticatedUserContext = Depends(get_authenticated_user_context),
) -> OnboardingStateResponse:
    return state_response(context.user)


@router.put("/users/me/onboarding", response_model=OnboardingStateResponse)
def update_onboarding_selection(
    request: OnboardingSelectionRequest,
    context: AuthenticatedUserContext = Depends(get_authenticated_user_context),
    db: Session = Depends(get_db),
) -> OnboardingStateResponse:
    try:
        user = select_onboarding_preference(db, context.user, request.preference.value)
    except OnboardingAlreadyCompleted as error:
        raise HTTPException(status_code=409, detail="Onboarding is already completed with another workspace preference.") from error
    except LookupError as error:
        raise HTTPException(status_code=404, detail="AFIP user is not provisioned.") from error
    except SQLAlchemyError as error:
        raise HTTPException(status_code=503, detail="Onboarding state is temporarily unavailable.") from error
    return state_response(user)


@router.post("/users/me/onboarding/complete", response_model=OnboardingStateResponse)
def complete_user_onboarding(
    request: OnboardingSelectionRequest,
    context: AuthenticatedUserContext = Depends(get_authenticated_user_context),
    db: Session = Depends(get_db),
) -> OnboardingStateResponse:
    try:
        user = complete_onboarding(db, context.user, request.preference.value)
    except OnboardingAlreadyCompleted as error:
        raise HTTPException(status_code=409, detail="Onboarding is already completed with another workspace preference.") from error
    except LookupError as error:
        raise HTTPException(status_code=404, detail="AFIP user is not provisioned.") from error
    except SQLAlchemyError as error:
        raise HTTPException(status_code=503, detail="Onboarding completion is temporarily unavailable.") from error
    return state_response(user)
