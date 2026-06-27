from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, or_
from sqlalchemy.orm import joinedload
from sqlalchemy.exc import IntegrityError
from datetime import datetime
from core.database import get_db
from core.auth import get_current_user, get_optional_user
from models.models import Video, User, VideoLike, Comment, VideoView
from pydantic import BaseModel, Field
from main import limiter, _real_ip

router = APIRouter(prefix="/videos", tags=["videos"])

def _video_to_dict(v: Video, user_id: str | None = None, liked_ids: set | None = None) -> dict:
    tags = [t.strip() for t in v.tags.split(",")] if v.tags else []
    return {
        "id": v.id,
        "title": v.title,
        "description": v.description,
        "category": v.category,
        "tags": tags,
        "mux_playback_id": v.mux_playback_id,
        "thumbnail": f"https://image.mux.com/{v.mux_playback_id}/thumbnail.jpg" if v.mux_playback_id else None,
        "duration": v.duration,
        "views": v.views,
        "likes": v.likes,
        "affiliate_url": v.affiliate_url,
        "kick_url": v.kick_url,
        "is_promoted": v.is_promoted,
        "user_liked": v.id in (liked_ids or set()),
        "created_at": v.created_at.isoformat() if v.created_at else None,
        "creator": {
            "id": v.creator.id,
            "username": v.creator.username,
            "display_name": v.creator.display_name,
            "avatar": v.creator.avatar,
            "is_verified": v.creator.is_verified,
            "kick_url": v.creator.kick_url,
            "bio": v.creator.bio,
            "subscriber_count": v.creator.subscriber_count,
        } if v.creator else None,
    }


@router.get("")
async def list_videos(
    category: str = Query("", max_length=64),
    sort: str = Query("trending"),
    page: int = Query(1, ge=1, le=500),
    db: AsyncSession = Depends(get_db),
    user: dict | None = Depends(get_optional_user),
):
    q = select(Video).options(joinedload(Video.creator)).join(Video.creator)
    if category:
        q = q.where(Video.category == category)

    if sort not in ("new", "top", "trending"):
        sort = "trending"
    if sort == "new":
        q = q.order_by(desc(Video.created_at))
    elif sort == "top":
        q = q.order_by(desc(Video.views))
    else:
        q = q.order_by(desc(Video.views * 0.5 + Video.likes * 0.3))

    limit, offset = 24, (page - 1) * 24
    q = q.limit(limit).offset(offset)
    result = await db.execute(q)
    videos = result.scalars().all()

    # Promoted strip
    promo_q = select(Video).options(joinedload(Video.creator)).join(Video.creator).where(
        Video.is_promoted == True,
        Video.promoted_until >= datetime.utcnow()
    ).limit(4)
    promo_result = await db.execute(promo_q)
    promoted = promo_result.scalars().all()

    return {
        "videos": [_video_to_dict(v) for v in videos],
        "promoted": [_video_to_dict(p) for p in promoted],
    }


@router.get("/{video_id}")
async def get_video(
    video_id: str,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: dict | None = Depends(get_optional_user),
):
    result = await db.execute(
        select(Video).options(joinedload(Video.creator)).join(Video.creator).where(Video.id == video_id)
    )
    video = result.scalar_one_or_none()
    if not video:
        raise HTTPException(404, "Video not found")

    # Count view once per user (or real IP for guests). Use INSERT to avoid TOCTOU race.
    viewer_key = user["sub"] if user else _real_ip(request)
    try:
        db.add(VideoView(video_id=video_id, viewer_key=viewer_key))
        video.views += 1
        video.creator.total_views += 1
        await db.commit()
    except IntegrityError:
        await db.rollback()  # duplicate view — already counted, that's fine

    liked_ids: set = set()
    if user:
        like_result = await db.execute(
            select(VideoLike.video_id).where(
                VideoLike.user_id == user["sub"],
                VideoLike.video_id == video_id,
            )
        )
        if like_result.scalar():
            liked_ids.add(video_id)

    return _video_to_dict(video, user["sub"] if user else None, liked_ids)


@router.post("/{video_id}/like")
@limiter.limit("30/minute")
async def like_video(
    request: Request,
    video_id: str,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    video_result = await db.execute(select(Video).where(Video.id == video_id))
    video = video_result.scalar_one_or_none()
    if not video:
        raise HTTPException(404, "Not found")

    existing = await db.execute(
        select(VideoLike).where(
            VideoLike.video_id == video_id, VideoLike.user_id == user["sub"]
        )
    )
    like = existing.scalar_one_or_none()

    try:
        if like:
            await db.delete(like)
            await db.flush()
            video.likes = max(0, video.likes - 1)
            liked = False
        else:
            db.add(VideoLike(video_id=video_id, user_id=user["sub"]))
            await db.flush()
            video.likes += 1
            liked = True
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(409, "Conflict — try again")

    return {"liked": liked, "likes": video.likes}


@router.get("/{video_id}/comments")
async def get_comments(
    video_id: str,
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Comment).join(Comment.user).where(Comment.video_id == video_id)
        .order_by(desc(Comment.created_at))
        .limit(limit).offset(offset)
    )
    comments = result.scalars().all()
    return [
        {
            "id": c.id,
            "body": c.body,
            "created_at": c.created_at.isoformat(),
            "user": {
                "id": c.user.id,
                "display_name": c.user.display_name,
                "avatar": c.user.avatar,
                "is_verified": c.user.is_verified,
            }
        }
        for c in comments
    ]


class CommentIn(BaseModel):
    body: str = Field(..., min_length=1, max_length=2000)

@router.post("/{video_id}/comments")
@limiter.limit("10/minute")
async def post_comment(
    request: Request,
    video_id: str,
    payload: CommentIn,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    comment = Comment(video_id=video_id, user_id=user["sub"], body=payload.body.strip())
    db.add(comment)
    await db.commit()
    await db.refresh(comment)
    return {"id": comment.id, "body": comment.body, "created_at": comment.created_at.isoformat()}
