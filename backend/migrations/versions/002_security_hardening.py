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

    # Add unique constraint to video_likes if it doesn't already exist
    try:
        op.create_unique_constraint("uq_video_like", "video_likes", ["video_id", "user_id"])
    except Exception:
        pass  # constraint already exists on existing deployments


def downgrade():
    op.drop_table("video_views")
    try:
        op.drop_constraint("uq_video_like", "video_likes")
    except Exception:
        pass
