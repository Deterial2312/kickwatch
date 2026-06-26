"""Initial schema

Revision ID: 001
Revises:
Create Date: 2026-06-26
"""
from alembic import op
import sqlalchemy as sa

revision = "001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "users",
        sa.Column("id", sa.String, primary_key=True),
        sa.Column("username", sa.String(64), unique=True, nullable=False),
        sa.Column("display_name", sa.String(128), nullable=False),
        sa.Column("avatar", sa.String),
        sa.Column("bio", sa.Text),
        sa.Column("kick_url", sa.String),
        sa.Column("contact_email", sa.String),
        sa.Column("is_verified", sa.Boolean, default=False),
        sa.Column("verification_status", sa.String(16), default="pending"),
        sa.Column("subscriber_count", sa.Integer, default=0),
        sa.Column("total_views", sa.Integer, default=0),
        sa.Column("stripe_customer_id", sa.String),
        sa.Column("created_at", sa.DateTime),
    )
    op.create_index("ix_users_username", "users", ["username"])

    op.create_table(
        "videos",
        sa.Column("id", sa.String, primary_key=True),
        sa.Column("creator_id", sa.String, sa.ForeignKey("users.id"), nullable=False),
        sa.Column("title", sa.String(256), nullable=False),
        sa.Column("description", sa.Text),
        sa.Column("category", sa.String(64)),
        sa.Column("tags", sa.Text),
        sa.Column("mux_asset_id", sa.String),
        sa.Column("mux_playback_id", sa.String),
        sa.Column("thumbnail_url", sa.String),
        sa.Column("duration", sa.Integer, default=0),
        sa.Column("views", sa.Integer, default=0),
        sa.Column("likes", sa.Integer, default=0),
        sa.Column("affiliate_url", sa.String),
        sa.Column("kick_url", sa.String),
        sa.Column("is_promoted", sa.Boolean, default=False),
        sa.Column("promoted_until", sa.DateTime),
        sa.Column("is_premium", sa.Boolean, default=False),
        sa.Column("created_at", sa.DateTime),
    )

    op.create_table(
        "clips",
        sa.Column("id", sa.String, primary_key=True),
        sa.Column("creator_id", sa.String, sa.ForeignKey("users.id"), nullable=False),
        sa.Column("title", sa.String(256), nullable=False),
        sa.Column("category", sa.String(64)),
        sa.Column("mux_asset_id", sa.String),
        sa.Column("mux_playback_id", sa.String),
        sa.Column("aspect_ratio", sa.String(8), default="16:9"),
        sa.Column("duration", sa.Integer, default=0),
        sa.Column("views", sa.Integer, default=0),
        sa.Column("likes", sa.Integer, default=0),
        sa.Column("affiliate_url", sa.String),
        sa.Column("created_at", sa.DateTime),
    )

    op.create_table(
        "comments",
        sa.Column("id", sa.String, primary_key=True),
        sa.Column("video_id", sa.String, sa.ForeignKey("videos.id"), nullable=False),
        sa.Column("user_id", sa.String, sa.ForeignKey("users.id"), nullable=False),
        sa.Column("body", sa.Text, nullable=False),
        sa.Column("created_at", sa.DateTime),
    )

    op.create_table(
        "subscriptions",
        sa.Column("id", sa.String, primary_key=True),
        sa.Column("subscriber_id", sa.String, sa.ForeignKey("users.id"), nullable=False),
        sa.Column("creator_id", sa.String, sa.ForeignKey("users.id"), nullable=False),
        sa.Column("stripe_subscription_id", sa.String),
        sa.Column("is_premium", sa.Boolean, default=False),
        sa.Column("created_at", sa.DateTime),
    )

    op.create_table(
        "affiliate_clicks",
        sa.Column("id", sa.String, primary_key=True),
        sa.Column("video_id", sa.String, sa.ForeignKey("videos.id"), nullable=False),
        sa.Column("user_id", sa.String, sa.ForeignKey("users.id")),
        sa.Column("ip_hash", sa.String),
        sa.Column("platform_cut", sa.Float, default=0.15),
        sa.Column("clicked_at", sa.DateTime),
    )

    op.create_table(
        "promoted_content",
        sa.Column("id", sa.String, primary_key=True),
        sa.Column("video_id", sa.String, sa.ForeignKey("videos.id"), nullable=False),
        sa.Column("creator_id", sa.String, sa.ForeignKey("users.id"), nullable=False),
        sa.Column("stripe_payment_intent_id", sa.String),
        sa.Column("budget_usd", sa.Float),
        sa.Column("starts_at", sa.DateTime),
        sa.Column("ends_at", sa.DateTime),
        sa.Column("created_at", sa.DateTime),
    )

    op.create_table(
        "sponsorship_listings",
        sa.Column("id", sa.String, primary_key=True),
        sa.Column("brand_name", sa.String(128), nullable=False),
        sa.Column("description", sa.Text, nullable=False),
        sa.Column("budget_range", sa.String(64)),
        sa.Column("contact_email", sa.String, nullable=False),
        sa.Column("categories", sa.Text),
        sa.Column("is_active", sa.Boolean, default=True),
        sa.Column("created_at", sa.DateTime),
    )

    op.create_table(
        "video_likes",
        sa.Column("id", sa.String, primary_key=True),
        sa.Column("video_id", sa.String, sa.ForeignKey("videos.id"), nullable=False),
        sa.Column("user_id", sa.String, sa.ForeignKey("users.id"), nullable=False),
        sa.Column("created_at", sa.DateTime),
    )
    op.create_unique_constraint("uq_video_likes", "video_likes", ["video_id", "user_id"])


def downgrade():
    for table in [
        "video_likes", "sponsorship_listings", "promoted_content",
        "affiliate_clicks", "subscriptions", "comments", "clips", "videos", "users"
    ]:
        op.drop_table(table)
