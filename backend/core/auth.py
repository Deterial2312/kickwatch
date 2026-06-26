"""Clerk JWT verification for FastAPI."""
import httpx
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from .config import settings

bearer = HTTPBearer(auto_error=False)

_jwks_cache: dict | None = None

async def _get_jwks() -> dict:
    global _jwks_cache
    if _jwks_cache:
        return _jwks_cache
    async with httpx.AsyncClient() as client:
        r = await client.get("https://api.clerk.com/v1/jwks", headers={
            "Authorization": f"Bearer {settings.clerk_secret_key}"
        })
        r.raise_for_status()
        _jwks_cache = r.json()
        return _jwks_cache

async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer)
) -> dict:
    if not credentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    token = credentials.credentials
    try:
        jwks = await _get_jwks()
        # Find the matching key
        unverified = jwt.get_unverified_header(token)
        key = next((k for k in jwks["keys"] if k["kid"] == unverified["kid"]), None)
        if not key:
            raise HTTPException(status_code=401, detail="Unknown token key")
        payload = jwt.decode(token, key, algorithms=["RS256"], options={"verify_aud": False})
        return payload
    except JWTError as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {e}")

async def get_optional_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer)
) -> dict | None:
    if not credentials:
        return None
    try:
        return await get_current_user(credentials)
    except HTTPException:
        return None

async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    meta = user.get("public_metadata", {})
    if meta.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user
