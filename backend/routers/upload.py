"""Handles Mux upload URL generation and video/clip record creation."""
from fastapi import APIRouter, Depends, Form, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession
from urllib.parse import urlparse
from pydantic import BaseModel
import mux_python
from mux_python.rest import ApiException
from core.database import get_db
from core.auth import get_current_user
from core.config import settings
from models.models import Video, Clip, User
from sqlalchemy import select
from main import limiter

_SAFE_SCHEMES = {"http", "https"}

def _validate_url(url: str, field: str) -> None:
    if not url:
        return
    try:
        scheme = urlparse(url).scheme.lower()
    except Exception:
        scheme = ""
    if scheme not in _SAFE_SCHEMES:
        raise HTTPException(400, f"Invalid URL scheme for {field}")

router = APIRouter(tags=["upload"])

def _mux_client():
    config = mux_python.Configuration()
    config.username = settings.mux_token_id
    config.password = settings.mux_token_secret
    return config


class UploadUrlRequest(BaseModel):
    type: str  # "video" | "clip"


@router.post("/mux/upload-url")
@limiter.limit("20/hour")
async def get_mux_upload_url(
    request: Request,
    payload: UploadUrlRequest,
    user: dict = Depends(get_current_user),
):
    config = _mux_client()
    with mux_python.ApiClient(config) as client:
        api = mux_python.DirectUploadsApi(client)
        try:
            response = api.create_direct_upload(
                mux_python.CreateUploadRequest(
                    new_asset_settings=mux_python.CreateAssetRequest(
                        playback_policy=[mux_python.PlaybackPolicy.PUBLIC],
                        mp4_support="standard",
                    ),
                    cors_origin=settings.frontend_url,  # locked to our frontend, not wildcard
                )
            )
            return {
                "upload_url": response.data.url,
                "upload_id": response.data.id,
            }
        except ApiException as e:
            raise HTTPException(500, f"Mux error: {e}")


@router.get("/mux/upload/{upload_id}")
async def poll_mux_upload(
    upload_id: str,
    user: dict = Depends(get_current_user),
):
    """Poll Mux to get asset_id after direct upload completes."""
    config = _mux_client()
    with mux_python.ApiClient(config) as client:
        api = mux_python.DirectUploadsApi(client)
        try:
            response = api.get_direct_upload(upload_id)
            upload = response.data
            return {
                "status": upload.status,  # "waiting" | "asset_created" | "errored"
                "asset_id": upload.asset_id if hasattr(upload, "asset_id") else None,
            }
        except ApiException as e:
            raise HTTPException(500, f"Mux error: {e}")


@router.post("/videos")
@limiter.limit("10/hour")
async def create_video(
    request: Request,
    title: str = Form(..., max_length=256),
    description: str = Form("", max_length=5000),
    category: str = Form("", max_length=64),
    tags: str = Form("", max_length=256),
    affiliate_url: str = Form("", max_length=2048),
    kick_url: str = Form("", max_length=2048),
    type: str = Form("video"),
    mux_asset_id: str = Form(""),
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    _validate_url(affiliate_url, "affiliate_url")
    _validate_url(kick_url, "kick_url")
    if type not in ("video", "clip"):
        raise HTTPException(400, "type must be 'video' or 'clip'")
    user_id = user["sub"]

    # Ensure user exists in DB
    result = await db.execute(select(User).where(User.id == user_id))
    db_user = result.scalar_one_or_none()
    if not db_user:
        # Auto-create from Clerk metadata
        db_user = User(
            id=user_id,
            username=user.get("username") or user_id[:12],
            display_name=user.get("first_name", "") + " " + user.get("last_name", ""),
        )
        db.add(db_user)

    # Fetch playback ID from Mux if we have the asset ID
    mux_playback_id = None
    if mux_asset_id:
        config = _mux_client()
        with mux_python.ApiClient(config) as client:
            api = mux_python.AssetsApi(client)
            try:
                asset = api.get_asset(mux_asset_id)
                if asset.data.playback_ids:
                    mux_playback_id = asset.data.playback_ids[0].id
            except ApiException:
                pass

    if type == "clip":
        clip = Clip(
            creator_id=user_id,
            title=title,
            category=category or None,
            mux_asset_id=mux_asset_id or None,
            mux_playback_id=mux_playback_id,
            affiliate_url=affiliate_url or None,
        )
        db.add(clip)
        await db.commit()
        await db.refresh(clip)
        return {"id": clip.id, "type": "clip"}
    else:
        video = Video(
            creator_id=user_id,
            title=title,
            description=description or None,
            category=category or None,
            tags=tags or None,
            affiliate_url=affiliate_url or None,
            kick_url=kick_url or None,
            mux_asset_id=mux_asset_id or None,
            mux_playback_id=mux_playback_id,
        )
        db.add(video)
        await db.commit()
        await db.refresh(video)
        return {"id": video.id, "type": "video"}
