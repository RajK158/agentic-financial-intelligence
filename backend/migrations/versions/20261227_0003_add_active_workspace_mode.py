"""Persist the user's active demo or personal workspace mode.

Revision ID: 20261227_0003
Revises: 20261226_0002
"""
from alembic import op
import sqlalchemy as sa

revision = "20261227_0003"
down_revision = "20261226_0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("active_workspace_mode", sa.String(length=12), server_default="personal", nullable=False),
    )
    op.execute(
        "UPDATE users SET active_workspace_mode = "
        "CASE WHEN onboarding_completed_at IS NOT NULL "
        "AND onboarding_preference = 'explore_demo' THEN 'demo' ELSE 'personal' END"
    )
    op.create_check_constraint(
        "ck_users_active_workspace_mode_valid",
        "users",
        "active_workspace_mode IN ('demo', 'personal')",
    )


def downgrade() -> None:
    op.drop_constraint("ck_users_active_workspace_mode_valid", "users", type_="check")
    op.drop_column("users", "active_workspace_mode")
