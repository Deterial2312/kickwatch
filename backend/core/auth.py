"""Clerk JWT verification for FastAPI."""
import time
import httpx
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from .config import settings

bearer = HTTPBearer(auto_error=False)

_JWKS_TTL = 3600  # re-fetch keys every hour so key rotations are handled
_jwks_cache: tuple[dict, float] | None = None

async def _get_jwks() -> dict:
    global _jwks_cache
    now = time.monotonic()
    if _jwks_cache and now - _jwks_cache[1] < _JWKS_TTL:
        return _jwks_cache[0]
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.get("https://api.clerk.com/v1/jwks", headers={
            "Authorization": f"Bearer {settings.clerk_secret_key}"
        })
        r.raise_for_status()
        data = r.json()
        _jwks_cache = (data, now)
        return data

async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer)
) -> dict:
    if not credentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    token = credentials.credentials
    try:
        jwks = await _get_jwks()
        unverified_header = jwt.get_unverified_header(token)
        key = next((k for k in jwks["keys"] if k["kid"] == unverified_header["kid"]), None)
        if not key:
            # Key not in cache — try a fresh fetch in case Clerk just rotated
            global _jwks_cache
            _jwks_cache = None
            jwks = await _get_jwks()
            key = next((k for k in jwks["keys"] if k["kid"] == unverified_header["kid"]), None)
        if not key:
            raise HTTPException(status_code=401, detail="Unknown signing key")
        payload = jwt.decode(
            token,
            key,
            algorithms=["RS256"],
            options={
                "verify_aud": False,   # Clerk tokens don't use aud
                "verify_exp": True,    # always enforce expiry
                "verify_nbf": True,    # enforce not-before
                "verify_iat": True,    # enforce issued-at
            },
        )
        # Verify the token came from our Clerk instance
        expected_iss = settings.clerk_issuer
        if expected_iss and payload.get("iss") != expected_iss:
            raise HTTPException(status_code=401, detail="Invalid token issuer")
        return payload
    except JWTError as e:
        raise HTTPException(status_code=401, detail="Invalid token")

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
