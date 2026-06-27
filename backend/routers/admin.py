import httpx
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from core.database import get_db
from core.auth import require_admin
from core.config import settings
from models.models import User, VerificationStatus

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/verifications")
async def list_pending(
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    result = await db.execute(
        select(User).where(User.verification_status == VerificationStatus.pending)
    )
    users = result.scalars().all()
    return [
        {
            "id": u.id,
            "username": u.username,
            "display_name": u.display_name,
            "avatar": u.avatar,
            "bio": u.bio,
            "kick_url": u.kick_url,
            "video_count": 0,  # would join Video table for real count
        }
        for u in users
    ]


@router.post("/verifications/{user_id}/approve")
async def approve(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if user:
        user.is_verified = True
        user.verification_status = VerificationStatus.approved
        await db.commit()
        # Update Clerk public metadata
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.patch(
                    f"https://api.clerk.com/v1/users/{user_id}/metadata",
                    headers={"Authorization": f"Bearer {settings.clerk_secret_key}"},
                    json={"public_metadata": {"verified": True}},
                )
                r.raise_for_status()
        except Exception:
            pass  # DB is source of truth; Clerk metadata sync is best-effort
    return {"status": "approved"}


@router.post("/verifications/{user_id}/reject")
async def reject(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if user:
        user.verification_status = VerificationStatus.rejected
        await db.commit()
    return {"status": "rejected"}
