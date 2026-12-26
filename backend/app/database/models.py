from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database.session import Base


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("length(clerk_user_id) > 0", name="ck_users_clerk_user_id_nonempty"),
        CheckConstraint(
            "onboarding_preference IS NULL OR onboarding_preference IN "
            "('connect_accounts', 'import_statements', 'explore_demo', 'skip')",
            name="ck_users_onboarding_preference_valid",
        ),
        CheckConstraint("active_workspace_mode IN ('demo', 'personal')", name="ck_users_active_workspace_mode_valid"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    clerk_user_id: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now())
    onboarding_preference: Mapped[str | None] = mapped_column(String(32), nullable=True)
    onboarding_selected_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    onboarding_completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    active_workspace_mode: Mapped[str] = mapped_column(String(12), nullable=False, server_default="personal")
