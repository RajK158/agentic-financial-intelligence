"""Add persistent user onboarding selection and completion timestamps.

Revision ID: 20261226_0002
Revises: 20261225_0001
"""
from alembic import op
import sqlalchemy as sa

revision = "20261226_0002"
down_revision = "20261225_0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("onboarding_preference", sa.String(length=32), nullable=True))
    op.add_column("users", sa.Column("onboarding_selected_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("users", sa.Column("onboarding_completed_at", sa.DateTime(timezone=True), nullable=True))
    op.create_check_constraint(
        "ck_users_onboarding_preference_valid",
        "users",
        "onboarding_preference IS NULL OR onboarding_preference IN "
        "('connect_accounts', 'import_statements', 'explore_demo', 'skip')",
    )


def downgrade() -> None:
    op.drop_constraint("ck_users_onboarding_preference_valid", "users", type_="check")
    op.drop_column("users", "onboarding_completed_at")
    op.drop_column("users", "onboarding_selected_at")
    op.drop_column("users", "onboarding_preference")
