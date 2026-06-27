"""Security hardening: video_views dedup table + unique constraint on video_likes

Revision ID: 002
Revises: 001
Create Date: 2026-06-27
"""
from alembic import op
import sqlalchemy as sa

revision = "002"
down_revision = "001"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "video_views",
        sa.Column("id", sa.String, primary_key=True),
        sa.Column("video_id", sa.String, sa.ForeignKey("videos.id"), nullable=False, index=True),
        sa.Column("viewer_key", sa.String(128), nullable=False, index=True),
        sa.Column("viewed_at", sa.DateTime, nullable=False),
        sa.UniqueConstraint("video_id", "viewer_key", name="uq_video_view"),
    )

    for constraint, table, cols in [
        ("uq_video_like", "video_likes", ["video_id", "user_id"]),
        ("uq_subscription", "subscriptions", ["subscriber_id", "creator_id"]),
    ]:
        try:
            op.create_unique_constraint(constraint, table, cols)
        except Exception:
            pass  # already exists


def downgrade():
    op.drop_table("video_views")
    for constraint, table in [
        ("uq_video_like", "video_likes"),
        ("uq_subscription", "subscriptions"),
    ]:
        try:
            op.drop_constraint(constraint, table)
        except Exception:
            pass
