"""Affiliate click tracking — records click, returns destination URL."""
import hashlib
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from core.database import get_db
from core.auth import get_optional_user
from models.models import Video, AffiliateClick
from core.config import settings
from main import limiter, _real_ip

router = APIRouter(prefix="/affiliate", tags=["affiliate"])

_SAFE_SCHEMES = {"http", "https"}


@router.post("/click/{video_id}")
@limiter.limit("30/minute")
async def track_click(
    request: Request,
    video_id: str,
    db: AsyncSession = Depends(get_db),
    user: dict | None = Depends(get_optional_user),
):
    result = await db.execute(select(Video).where(Video.id == video_id))
    video = result.scalar_one_or_none()
    if not video or not video.affiliate_url:
        raise HTTPException(404, "No affiliate link for this video")

    # Reject non-http(s) affiliate URLs (blocks javascript:, data:, etc.)
    try:
        from urllib.parse import urlparse
        scheme = urlparse(video.affiliate_url).scheme.lower()
    except Exception:
        scheme = ""
    if scheme not in _SAFE_SCHEMES:
        raise HTTPException(400, "Invalid affiliate URL")

    ip_hash = hashlib.sha256(_real_ip(request).encode()).hexdigest()

    click = AffiliateClick(
        video_id=video_id,
        user_id=user["sub"] if user else None,
        ip_hash=ip_hash,
        platform_cut=settings.platform_affiliate_cut,
    )
    db.add(click)
    await db.commit()

    return {"destination": video.affiliate_url}
