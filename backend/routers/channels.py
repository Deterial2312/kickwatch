from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func
from sqlalchemy.exc import IntegrityError
from core.database import get_db
from core.auth import get_current_user, get_optional_user
from models.models import User, Video, Subscription
from main import limiter

router = APIRouter(prefix="/channels", tags=["channels"])


@router.get("/{username}")
async def get_channel(
    username: str,
    db: AsyncSession = Depends(get_db),
    user: dict | None = Depends(get_optional_user),
):
    result = await db.execute(select(User).where(User.username == username))
    channel = result.scalar_one_or_none()
    if not channel:
        raise HTTPException(404, "Channel not found")

    is_subscribed = False
    if user:
        sub = await db.execute(
            select(Subscription).where(
                Subscription.subscriber_id == user["sub"],
                Subscription.creator_id == channel.id,
            )
        )
        is_subscribed = sub.scalar_one_or_none() is not None

    return {
        "id": channel.id,
        "username": channel.username,
        "display_name": channel.display_name,
        "avatar": channel.avatar,
        "bio": channel.bio,
        "kick_url": channel.kick_url,
        "is_verified": channel.is_verified,
        "subscriber_count": channel.subscriber_count,
        "total_views": channel.total_views,
        "is_subscribed": is_subscribed,
        "categories": [],  # would be derived from video data
    }


@router.get("/{username}/videos")
async def get_channel_videos(
    username: str,
    page: int = Query(1),
    db: AsyncSession = Depends(get_db),
):
    user_result = await db.execute(select(User).where(User.username == username))
    channel = user_result.scalar_one_or_none()
    if not channel:
        raise HTTPException(404, "Channel not found")

    count_result = await db.execute(
        select(func.count()).select_from(Video).where(Video.creator_id == channel.id)
    )
    total = count_result.scalar()

    result = await db.execute(
        select(Video).where(Video.creator_id == channel.id)
        .order_by(desc(Video.created_at))
        .limit(24).offset((page - 1) * 24)
    )
    videos = result.scalars().all()

    return {
        "total": total,
        "videos": [
            {
                "id": v.id,
                "title": v.title,
                "category": v.category,
                "mux_playback_id": v.mux_playback_id,
                "thumbnail": f"https://image.mux.com/{v.mux_playback_id}/thumbnail.jpg" if v.mux_playback_id else None,
                "duration": v.duration,
                "views": v.views,
                "likes": v.likes,
                "created_at": v.created_at.isoformat(),
                "creator": {
                    "username": channel.username,
                    "display_name": channel.display_name,
                    "avatar": channel.avatar,
                    "is_verified": channel.is_verified,
                },
            }
            for v in videos
        ]
    }


@router.post("/{channel_id}/subscribe")
@limiter.limit("20/minute")
async def subscribe(
    request: Request,
    channel_id: str,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    if user["sub"] == channel_id:
        raise HTTPException(400, "Cannot subscribe to yourself")

    creator_result = await db.execute(select(User).where(User.id == channel_id))
    if not creator_result.scalar_one_or_none():
        raise HTTPException(404, "Channel not found")

    try:
        sub = Subscription(subscriber_id=user["sub"], creator_id=channel_id)
        db.add(sub)
        await db.flush()
        # Atomic increment only if insert succeeded
        await db.execute(
            User.__table__.update()
            .where(User.id == channel_id)
            .values(subscriber_count=User.subscriber_count + 1)
        )
        await db.commit()
    except IntegrityError:
        await db.rollback()  # already subscribed

    return {"subscribed": True}
