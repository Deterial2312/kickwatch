from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from sqlalchemy.orm import joinedload
from core.database import get_db
from core.auth import get_optional_user
from models.models import Clip

router = APIRouter(prefix="/clips", tags=["clips"])

@router.get("")
async def list_clips(
    category: str = Query("", max_length=64),
    page: int = Query(1, ge=1, le=500),
    db: AsyncSession = Depends(get_db),
    user: dict | None = Depends(get_optional_user),
):
    q = select(Clip).options(joinedload(Clip.creator))
    if category:
        q = q.where(Clip.category == category)
    q = q.order_by(desc(Clip.created_at)).limit(50).offset((page - 1) * 50)
    result = await db.execute(q)
    clips = result.scalars().all()

    return {
        "clips": [
            {
                "id": c.id,
                "title": c.title,
                "category": c.category,
                "mux_playback_id": c.mux_playback_id,
                "aspect_ratio": c.aspect_ratio,
                "duration": c.duration,
                "views": c.views,
                "likes": c.likes,
                "affiliate_url": c.affiliate_url,
                "created_at": c.created_at.isoformat(),
                "creator": {
                    "id": c.creator.id,
                    "username": c.creator.username,
                    "display_name": c.creator.display_name,
                    "avatar": c.creator.avatar,
                    "is_verified": c.creator.is_verified,
                } if c.creator else None,
            }
            for c in clips
        ]
    }
