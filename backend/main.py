from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from core.config import settings
from routers import videos, clips, upload, channels, search, affiliate, payments, admin, sponsorships, clerk_webhook

limiter = Limiter(key_func=get_remote_address, default_limits=["300/minute"])

app = FastAPI(title="KickWatch API", version="1.0.0")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

PRODUCTION_ORIGINS = [
    "https://kickwatch.vercel.app",
    "https://www.kickwatch.vercel.app",
]
DEV_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"]

ALLOWED_ORIGINS = list({
    settings.frontend_url,
    *PRODUCTION_ORIGINS,
    *(DEV_ORIGINS if settings.environment != "production" else []),
})

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(videos.router)
app.include_router(clips.router)
app.include_router(upload.router)
app.include_router(channels.router)
app.include_router(search.router)
app.include_router(affiliate.router)
app.include_router(payments.router)
app.include_router(admin.router)
app.include_router(sponsorships.router)
app.include_router(clerk_webhook.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
