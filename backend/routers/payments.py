"""Stripe payments: premium subscriptions + promoted clip boosts.

⚠️  HIGH-RISK NOTE:
Stripe may classify gambling-adjacent platforms as high-risk merchants.
If Stripe declines your account, consider alternatives:
  - Paddle (handles merchant-of-record, more lenient)
  - Coinbase Commerce (crypto payments, no gambling restrictions)
  - PayPro Global
Contact your payment provider's risk team BEFORE going live.
"""
import stripe
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Request, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from core.database import get_db
from core.auth import get_current_user
from core.config import settings
from models.models import User, Video, Subscription, PromotedContent

stripe.api_key = settings.stripe_secret_key

router = APIRouter(prefix="/payments", tags=["payments"])


class SubscribeRequest(BaseModel):
    creator_id: str


class BoostRequest(BaseModel):
    video_id: str
    budget: float  # USD


class PlatformSubscribeRequest(BaseModel):
    price_id: str


@router.post("/subscribe")
async def create_subscription(
    payload: SubscribeRequest,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """Create a Stripe Checkout session for a premium creator subscription."""
    user_result = await db.execute(select(User).where(User.id == user["sub"]))
    db_user = user_result.scalar_one_or_none()
    if not db_user:
        raise HTTPException(404, "User not found")

    # Get or create Stripe customer
    if not db_user.stripe_customer_id:
        # Clerk JWT puts email at top level or in email claim
        email = user.get("email") or user.get("primary_email_address_id") or db_user.contact_email or ""
        customer = stripe.Customer.create(
            email=email,
            name=db_user.display_name or db_user.username,
            metadata={"clerk_id": user["sub"]},
        )
        db_user.stripe_customer_id = customer.id
        await db.commit()

    session = stripe.checkout.Session.create(
        customer=db_user.stripe_customer_id,
        mode="subscription",
        line_items=[{"price": settings.stripe_subscription_price_id, "quantity": 1}],
        success_url=f"{settings.frontend_url}/creator/{payload.creator_id}?subscribed=1",
        cancel_url=f"{settings.frontend_url}/creator/{payload.creator_id}",
        metadata={
            "subscriber_id": user["sub"],
            "creator_id": payload.creator_id,
            "type": "premium_subscription",
        },
    )
    return {"checkout_url": session.url}


@router.post("/platform-subscribe")
async def platform_subscribe(
    payload: PlatformSubscribeRequest,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """Create Stripe Checkout for KickWatch platform premium."""
    user_result = await db.execute(select(User).where(User.id == user["sub"]))
    db_user = user_result.scalar_one_or_none()
    if not db_user:
        raise HTTPException(404, "User not found")

    if not db_user.stripe_customer_id:
        email = user.get("email") or db_user.contact_email or ""
        customer = stripe.Customer.create(
            email=email,
            name=db_user.display_name or db_user.username,
            metadata={"clerk_id": user["sub"]},
        )
        db_user.stripe_customer_id = customer.id
        await db.commit()

    allowed_prices = {settings.stripe_platform_monthly_price_id, settings.stripe_platform_annual_price_id}
    if payload.price_id not in allowed_prices:
        raise HTTPException(400, "Invalid price ID")

    session = stripe.checkout.Session.create(
        customer=db_user.stripe_customer_id,
        mode="subscription",
        line_items=[{"price": payload.price_id, "quantity": 1}],
        success_url=f"{settings.frontend_url}/?premium=1",
        cancel_url=f"{settings.frontend_url}/premium",
        metadata={"subscriber_id": user["sub"], "type": "platform_premium"},
    )
    return {"checkout_url": session.url}


@router.post("/boost")
async def boost_clip(
    payload: BoostRequest,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """Pay to promote a video in the feed."""
    if payload.budget < 10:
        raise HTTPException(400, "Minimum boost budget is $10")

    session = stripe.checkout.Session.create(
        mode="payment",
        line_items=[{
            "price_data": {
                "currency": "usd",
                "product_data": {"name": f"Promoted Clip Boost — ${payload.budget:.0f}"},
                "unit_amount": int(payload.budget * 100),
            },
            "quantity": 1,
        }],
        success_url=f"{settings.frontend_url}/video/{payload.video_id}?boosted=1",
        cancel_url=f"{settings.frontend_url}/video/{payload.video_id}",
        metadata={
            "video_id": payload.video_id,
            "creator_id": user["sub"],
            "type": "clip_boost",
            "budget": str(payload.budget),
        },
    )
    return {"checkout_url": session.url}


@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(None),
    db: AsyncSession = Depends(get_db),
):
    """Handle Stripe webhook events."""
    body = await request.body()
    try:
        event = stripe.Webhook.construct_event(
            body, stripe_signature, settings.stripe_webhook_secret
        )
    except stripe.error.SignatureVerificationError:
        raise HTTPException(400, "Invalid signature")

    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        meta = session.get("metadata", {})

        if meta.get("type") == "premium_subscription":
            sub = Subscription(
                subscriber_id=meta["subscriber_id"],
                creator_id=meta["creator_id"],
                stripe_subscription_id=session.get("subscription"),
                is_premium=True,
            )
            db.add(sub)
            # Update creator subscriber count
            creator = await db.execute(select(User).where(User.id == meta["creator_id"]))
            c = creator.scalar_one_or_none()
            if c:
                c.subscriber_count += 1
            await db.commit()

        elif meta.get("type") == "clip_boost":
            video_result = await db.execute(select(Video).where(Video.id == meta["video_id"]))
            video = video_result.scalar_one_or_none()
            if video:
                budget = float(meta.get("budget", 10))
                # $1 per day of promotion
                days = max(1, int(budget))
                video.is_promoted = True
                video.promoted_until = datetime.utcnow() + timedelta(days=days)
                db.add(PromotedContent(
                    video_id=video.id,
                    creator_id=meta["creator_id"],
                    stripe_payment_intent_id=session.get("payment_intent"),
                    budget_usd=budget,
                    starts_at=datetime.utcnow(),
                    ends_at=video.promoted_until,
                ))
                await db.commit()

    return {"received": True}
