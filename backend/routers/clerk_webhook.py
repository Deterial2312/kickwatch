"""Clerk webhook — syncs new users into the DB automatically."""
from fastapi import APIRouter, Request, HTTPException, Header
from sqlalchemy import select
from svix.webhooks import Webhook, WebhookVerificationError
from core.database import AsyncSessionLocal
from core.config import settings
from models.models import User

router = APIRouter(prefix="/webhooks", tags=["webhooks"])


@router.post("/clerk")
async def clerk_webhook(
    request: Request,
    svix_id: str = Header(None),
    svix_timestamp: str = Header(None),
    svix_signature: str = Header(None),
):
    if not settings.clerk_webhook_secret:
        raise HTTPException(500, "Webhook secret not configured")
    body = await request.body()
    wh = Webhook(settings.clerk_webhook_secret)
    try:
        event = wh.verify(body, {
            "svix-id": svix_id,
            "svix-timestamp": svix_timestamp,
            "svix-signature": svix_signature,
        })
    except WebhookVerificationError:
        raise HTTPException(400, "Invalid webhook signature")

    if event["type"] == "user.created":
        data = event["data"]
        async with AsyncSessionLocal() as db:
            # Idempotency: skip if user already exists (Svix may retry on timeout)
            existing = await db.execute(select(User).where(User.id == data["id"]))
            if existing.scalar_one_or_none():
                return {"received": True}

            user = User(
                id=data["id"],
                username=data.get("username") or data["id"][:12],
                display_name=(data.get("first_name", "") + " " + data.get("last_name", "")).strip()
                             or data.get("username", "Anonymous"),
                avatar=data.get("image_url"),
                contact_email=data["email_addresses"][0]["email_address"] if data.get("email_addresses") else None,
            )
            db.add(user)
            await db.commit()

    return {"received": True}
