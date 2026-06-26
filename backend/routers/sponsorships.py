from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from pydantic import BaseModel
from core.database import get_db
from core.auth import get_current_user
from models.models import User, SponsorshipListing

router = APIRouter(prefix="/sponsorships", tags=["sponsorships"])


@router.get("")
async def list_sponsorships(db: AsyncSession = Depends(get_db)):
    """Return verified creators available for sponsorship + active listings."""
    creators_result = await db.execute(
        select(User)
        .where(User.is_verified == True)
        .order_by(desc(User.subscriber_count))
        .limit(50)
    )
    creators = creators_result.scalars().all()

    listings_result = await db.execute(
        select(SponsorshipListing)
        .where(SponsorshipListing.is_active == True)
        .order_by(desc(SponsorshipListing.created_at))
    )
    listings = listings_result.scalars().all()

    return {
        "creators": [
            {
                "id": c.id,
                "username": c.username,
                "display_name": c.display_name,
                "avatar": c.avatar,
                "bio": c.bio,
                "subscriber_count": c.subscriber_count,
                "total_views": c.total_views,
                "contact_email": c.contact_email,
                "categories": [cat.strip() for cat in c.bio.split(",")[:3]] if c.bio else [],
            }
            for c in creators
        ],
        "listings": [
            {
                "id": l.id,
                "brand_name": l.brand_name,
                "description": l.description,
                "budget_range": l.budget_range,
                "contact_email": l.contact_email,
            }
            for l in listings
        ],
    }


class SponsorshipIn(BaseModel):
    brand_name: str
    description: str
    budget_range: str = ""
    contact_email: str
    categories: str = ""


@router.post("")
async def create_listing(
    payload: SponsorshipIn,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    listing = SponsorshipListing(
        brand_name=payload.brand_name,
        description=payload.description,
        budget_range=payload.budget_range or None,
        contact_email=payload.contact_email,
        categories=payload.categories or None,
    )
    db.add(listing)
    await db.commit()
    await db.refresh(listing)
    return {"id": listing.id}
