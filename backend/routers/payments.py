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
from pydantic import BaseModel, Field
from core.database import get_db
from core.auth import get_current_user
from core.config import settings
from models.models import User, Video, Subscription, PromotedContent
from main import limiter

stripe.api_key = settings.stripe_secret_key

router = APIRouter(prefix="/payments", tags=["payments"])


class SubscribeRequest(BaseModel):
    creator_id: str


class BoostRequest(BaseModel):
    video_id: str
    budget: float = Field(..., ge=10, le=10000)  # $10 min, $10k max


class PlatformSubscribeRequest(BaseModel):
    price_id: str = Field(..., min_length=1)


@router.post("/subscribe")
@limiter.limit("5/minute")
async def create_subscription(
    request: Request,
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
@limiter.limit("5/minute")
async def platform_subscribe(
    request: Request,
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
    # Guard: if price env vars aren't set, the set contains empty strings — reject all
    allowed_prices.discard("")
    if not allowed_prices or payload.price_id not in allowed_prices:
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
@limiter.limit("10/minute")
async def boost_clip(
    request: Request,
    payload: BoostRequest,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """Pay to promote a video in the feed."""
    video_result = await db.execute(select(Video).where(Video.id == payload.video_id))
    video = video_result.scalar_one_or_none()
    if not video:
        raise HTTPException(404, "Video not found")
    if video.creator_id != user["sub"]:
        raise HTTPException(403, "You can only boost your own videos")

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
            stripe_sub_id = session.get("subscription")
            subscriber_id = meta.get("subscriber_id")
            creator_id = meta.get("creator_id")
            if not subscriber_id or not creator_id:
                return {"received": True}
            # Idempotency: skip if this Stripe subscription was already recorded
            existing_sub = await db.execute(
                select(Subscription).where(Subscription.stripe_subscription_id == stripe_sub_id)
            )
            if not existing_sub.scalar_one_or_none():
                sub = Subscription(
                    subscriber_id=subscriber_id,
                    creator_id=creator_id,
                    stripe_subscription_id=stripe_sub_id,
                    is_premium=True,
                )
                db.add(sub)
                creator = await db.execute(select(User).where(User.id == creator_id))
                c = creator.scalar_one_or_none()
                if c:
                    c.subscriber_count += 1
                await db.commit()

        elif meta.get("type") == "clip_boost":
            payment_intent_id = session.get("payment_intent")
            video_id = meta.get("video_id")
            creator_id = meta.get("creator_id")
            if not video_id or not creator_id:
                return {"received": True}
            # Idempotency: skip if this payment intent already created a promotion
            if payment_intent_id:
                existing_promo = await db.execute(
                    select(PromotedContent).where(
                        PromotedContent.stripe_payment_intent_id == payment_intent_id
                    )
                )
                if existing_promo.scalar_one_or_none():
                    return {"received": True}
            video_result = await db.execute(select(Video).where(Video.id == video_id))
            video = video_result.scalar_one_or_none()
            if video:
                budget = min(float(meta.get("budget", 10)), 10000)
                # $1 per day of promotion, capped at 365 days
                days = min(max(1, int(budget)), 365)
                video.is_promoted = True
                video.promoted_until = datetime.utcnow() + timedelta(days=days)
                db.add(PromotedContent(
                    video_id=video.id,
                    creator_id=creator_id,
                    stripe_payment_intent_id=payment_intent_id,
                    budget_usd=budget,
                    starts_at=datetime.utcnow(),
                    ends_at=video.promoted_until,
                ))
                await db.commit()

    return {"received": True}
