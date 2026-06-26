from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.config import settings
from routers import videos, clips, upload, channels, search, affiliate, payments, admin, sponsorships, clerk_webhook

app = FastAPI(title="HighRoller API", version="1.0.0")

ALLOWED_ORIGINS = list({
    settings.frontend_url,
    "http://localhost:3000",
    "https://kickwatch.vercel.app",
    "https://www.kickwatch.vercel.app",
})

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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
