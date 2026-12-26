from enum import StrEnum

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.users.dependencies import get_authenticated_user_context
from app.users.service import (
    AuthenticatedUserContext,
    OnboardingIncomplete,
    set_active_workspace_mode,
)

router = APIRouter()


class WorkspaceMode(StrEnum):
    demo = "demo"
    personal = "personal"


class WorkspaceModeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    mode: WorkspaceMode


class WorkspaceModeResponse(BaseModel):
    mode: WorkspaceMode


@router.get("/users/me/workspace", response_model=WorkspaceModeResponse)
def get_workspace_mode(
    context: AuthenticatedUserContext = Depends(get_authenticated_user_context),
) -> WorkspaceModeResponse:
    return WorkspaceModeResponse(mode=context.user.active_workspace_mode)


@router.put("/users/me/workspace", response_model=WorkspaceModeResponse)
def update_workspace_mode(
    request: WorkspaceModeRequest,
    context: AuthenticatedUserContext = Depends(get_authenticated_user_context),
    db: Session = Depends(get_db),
) -> WorkspaceModeResponse:
    try:
        user = set_active_workspace_mode(db, context.user, request.mode.value)
    except OnboardingIncomplete as error:
        raise HTTPException(status_code=409, detail="Complete onboarding before switching workspaces.") from error
    except LookupError as error:
        raise HTTPException(status_code=404, detail="AFIP user is not provisioned.") from error
    except SQLAlchemyError as error:
        raise HTTPException(status_code=503, detail="Workspace mode is temporarily unavailable.") from error
    return WorkspaceModeResponse(mode=user.active_workspace_mode)
