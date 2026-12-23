"""add listing_id and listing_title to conversations

Revision ID: 001
Revises:
Create Date: 2025-01-01 00:00:00.000000
"""

from alembic import op
import sqlalchemy as sa

revision = "001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Add listing_id and listing_title columns to conversations
    op.add_column(
        "conversations",
        sa.Column("listing_id", sa.Integer(), nullable=True),
    )
    op.add_column(
        "conversations",
        sa.Column("listing_title", sa.String(length=255), nullable=True),
    )
    op.create_foreign_key(
        "fk_conversations_listing_id",
        "conversations",
        "listings",
        ["listing_id"],
        ["id"],
        ondelete="SET NULL",
    )


def downgrade() -> None:
    op.drop_constraint("fk_conversations_listing_id", "conversations", type_="foreignkey")
    op.drop_column("conversations", "listing_title")
    op.drop_column("conversations", "listing_id")
