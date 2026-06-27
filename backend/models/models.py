"""SQLAlchemy ORM models."""
import uuid
from datetime import datetime
from sqlalchemy import (
    String, Text, Integer, Float, Boolean, DateTime, ForeignKey,
    Enum as SAEnum, UniqueConstraint
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from core.database import Base
import enum

def new_uuid():
    return str(uuid.uuid4())

def now():
    return datetime.utcnow()


class VerificationStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String, primary_key=True)  # Clerk user ID
    username: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    display_name: Mapped[str] = mapped_column(String(128))
    avatar: Mapped[str | None] = mapped_column(String)
    bio: Mapped[str | None] = mapped_column(Text)
    kick_url: Mapped[str | None] = mapped_column(String)
    contact_email: Mapped[str | None] = mapped_column(String)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    verification_status: Mapped[VerificationStatus] = mapped_column(
        SAEnum(VerificationStatus), default=VerificationStatus.pending
    )
    subscriber_count: Mapped[int] = mapped_column(Integer, default=0)
    total_views: Mapped[int] = mapped_column(Integer, default=0)
    stripe_customer_id: Mapped[str | None] = mapped_column(String)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)

    videos: Mapped[list["Video"]] = relationship(back_populates="creator")
    clips: Mapped[list["Clip"]] = relationship(back_populates="creator")
    subscriptions_given: Mapped[list["Subscription"]] = relationship(
        foreign_keys="Subscription.subscriber_id", back_populates="subscriber"
    )


class Video(Base):
    __tablename__ = "videos"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    creator_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    title: Mapped[str] = mapped_column(String(256))
    description: Mapped[str | None] = mapped_column(Text)
    category: Mapped[str | None] = mapped_column(String(64))
    tags: Mapped[str | None] = mapped_column(Text)  # comma-separated
    mux_asset_id: Mapped[str | None] = mapped_column(String)
    mux_playback_id: Mapped[str | None] = mapped_column(String)
    thumbnail_url: Mapped[str | None] = mapped_column(String)
    duration: Mapped[int] = mapped_column(Integer, default=0)  # seconds
    views: Mapped[int] = mapped_column(Integer, default=0)
    likes: Mapped[int] = mapped_column(Integer, default=0)
    affiliate_url: Mapped[str | None] = mapped_column(String)
    kick_url: Mapped[str | None] = mapped_column(String)
    is_promoted: Mapped[bool] = mapped_column(Boolean, default=False)
    promoted_until: Mapped[datetime | None] = mapped_column(DateTime)
    is_premium: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)

    creator: Mapped["User"] = relationship(back_populates="videos")
    comments: Mapped[list["Comment"]] = relationship(back_populates="video")
    affiliate_clicks: Mapped[list["AffiliateClick"]] = relationship(back_populates="video")


class Clip(Base):
    __tablename__ = "clips"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    creator_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    title: Mapped[str] = mapped_column(String(256))
    category: Mapped[str | None] = mapped_column(String(64))
    mux_asset_id: Mapped[str | None] = mapped_column(String)
    mux_playback_id: Mapped[str | None] = mapped_column(String)
    aspect_ratio: Mapped[str] = mapped_column(String(8), default="16:9")  # "9:16" for vertical
    duration: Mapped[int] = mapped_column(Integer, default=0)
    views: Mapped[int] = mapped_column(Integer, default=0)
    likes: Mapped[int] = mapped_column(Integer, default=0)
    affiliate_url: Mapped[str | None] = mapped_column(String)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)

    creator: Mapped["User"] = relationship(back_populates="clips")


class Comment(Base):
    __tablename__ = "comments"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    video_id: Mapped[str] = mapped_column(ForeignKey("videos.id"))
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    body: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)

    video: Mapped["Video"] = relationship(back_populates="comments")
    user: Mapped["User"] = relationship()


class Subscription(Base):
    __tablename__ = "subscriptions"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    subscriber_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    creator_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    stripe_subscription_id: Mapped[str | None] = mapped_column(String, unique=True)
    is_premium: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)

    subscriber: Mapped["User"] = relationship(foreign_keys=[subscriber_id], back_populates="subscriptions_given")

    __table_args__ = (UniqueConstraint("subscriber_id", "creator_id", name="uq_subscription"),)


class AffiliateClick(Base):
    __tablename__ = "affiliate_clicks"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    video_id: Mapped[str] = mapped_column(ForeignKey("videos.id"))
    user_id: Mapped[str | None] = mapped_column(ForeignKey("users.id"))
    ip_hash: Mapped[str | None] = mapped_column(String)  # hashed for privacy
    platform_cut: Mapped[float] = mapped_column(Float, default=0.15)
    clicked_at: Mapped[datetime] = mapped_column(DateTime, default=now)

    video: Mapped["Video"] = relationship(back_populates="affiliate_clicks")


class PromotedContent(Base):
    __tablename__ = "promoted_content"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    video_id: Mapped[str] = mapped_column(ForeignKey("videos.id"))
    creator_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    stripe_payment_intent_id: Mapped[str | None] = mapped_column(String)
    budget_usd: Mapped[float] = mapped_column(Float)
    starts_at: Mapped[datetime] = mapped_column(DateTime)
    ends_at: Mapped[datetime] = mapped_column(DateTime)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)


class SponsorshipListing(Base):
    __tablename__ = "sponsorship_listings"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    brand_name: Mapped[str] = mapped_column(String(128))
    description: Mapped[str] = mapped_column(Text)
    budget_range: Mapped[str | None] = mapped_column(String(64))
    contact_email: Mapped[str] = mapped_column(String)
    categories: Mapped[str | None] = mapped_column(Text)  # comma-separated
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)


class VideoLike(Base):
    __tablename__ = "video_likes"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    video_id: Mapped[str] = mapped_column(ForeignKey("videos.id"))
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)

    __table_args__ = (UniqueConstraint("video_id", "user_id", name="uq_video_like"),)


class VideoView(Base):
    """Deduplicates view counts — one row per (video, viewer_key)."""
    __tablename__ = "video_views"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    video_id: Mapped[str] = mapped_column(ForeignKey("videos.id"), index=True)
    # Clerk user ID for authenticated users; hashed IP for guests
    viewer_key: Mapped[str] = mapped_column(String(128), index=True)
    viewed_at: Mapped[datetime] = mapped_column(DateTime, default=now)

    __table_args__ = (UniqueConstraint("video_id", "viewer_key", name="uq_video_view"),)
