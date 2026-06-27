from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, desc
from sqlalchemy.orm import joinedload
from core.database import get_db
from models.models import Video, User
from main import limiter

router = APIRouter(prefix="/search", tags=["search"])


@router.get("")
@limiter.limit("60/minute")
async def search(
    request: Request,
    q: str = Query("", max_length=200),
    category: str = Query("", max_length=64),
    db: AsyncSession = Depends(get_db),
):
    videos, creators = [], []

    if q or category:
        vq = select(Video).options(joinedload(Video.creator))
        if q:
            pattern = f"%{q}%"
            vq = vq.where(
                or_(
                    Video.title.ilike(pattern),
                    Video.description.ilike(pattern),
                    Video.tags.ilike(pattern),
                )
            )
        if category:
            vq = vq.where(Video.category == category)
        vq = vq.order_by(desc(Video.views)).limit(24)
        v_result = await db.execute(vq)
        v_rows = v_result.scalars().all()

        videos = [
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
                    "username": v.creator.username,
                    "display_name": v.creator.display_name,
                    "avatar": v.creator.avatar,
                    "is_verified": v.creator.is_verified,
                } if v.creator else None,
            }
            for v in v_rows
        ]

        if q:
            pattern = f"%{q}%"
            cq = select(User).where(
                or_(
                    User.username.ilike(pattern),
                    User.display_name.ilike(pattern),
                )
            ).order_by(desc(User.subscriber_count)).limit(8)
            c_result = await db.execute(cq)
            c_rows = c_result.scalars().all()
            creators = [
                {
                    "id": c.id,
                    "username": c.username,
                    "display_name": c.display_name,
                    "avatar": c.avatar,
                    "is_verified": c.is_verified,
                    "subscriber_count": c.subscriber_count,
                }
                for c in c_rows
            ]

    return {"videos": videos, "creators": creators}
