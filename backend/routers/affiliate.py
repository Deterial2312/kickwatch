"""Affiliate click tracking — records click, returns destination URL."""
import hashlib
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from core.database import get_db
from core.auth import get_optional_user
from models.models import Video, AffiliateClick
from core.config import settings

router = APIRouter(prefix="/affiliate", tags=["affiliate"])


@router.post("/click/{video_id}")
async def track_click(
    video_id: str,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: dict | None = Depends(get_optional_user),
):
    result = await db.execute(select(Video).where(Video.id == video_id))
    video = result.scalar_one_or_none()
    if not video or not video.affiliate_url:
        raise HTTPException(404, "No affiliate link for this video")

    # Hash the IP for privacy (no raw IP stored)
    client_ip = request.client.host if request.client else "unknown"
    ip_hash = hashlib.sha256(client_ip.encode()).hexdigest()

    click = AffiliateClick(
        video_id=video_id,
        user_id=user["sub"] if user else None,
        ip_hash=ip_hash,
        platform_cut=settings.platform_affiliate_cut,
    )
    db.add(click)
    await db.commit()

    # The frontend opens the URL directly — we just record the click
    return {"destination": video.affiliate_url}
