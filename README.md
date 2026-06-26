# HighRoller — Gambling Content Platform

YouTube/TikTok hybrid for gambling streamers. Dark Kick-style aesthetic, Mux video hosting, Clerk auth, Stripe payments, PostgreSQL.

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14 (App Router) + Tailwind |
| Backend | FastAPI (Python) |
| Database | PostgreSQL + SQLAlchemy async + Alembic |
| Video | Mux (upload, transcode, playback) |
| Auth | Clerk |
| Payments | Stripe (subscriptions + promoted clips) |
| CDN | Cloudflare (configure in your DNS) |

---

## Third-Party Account Setup (Manual)

### 1. Clerk — Authentication
- Create account at https://clerk.com
- Create application → copy `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`
- In Clerk dashboard → Webhooks → add endpoint `https://yourdomain.com/webhooks/clerk`
  - Subscribe to event: `user.created`
- To set admin role: Clerk dashboard → Users → select user → Public metadata → add `{"role": "admin"}`

### 2. Mux — Video Hosting
- Create account at https://mux.com
- Settings → API Access Tokens → create token → copy `MUX_TOKEN_ID` and `MUX_TOKEN_SECRET`
- Mux handles all transcoding, thumbnail generation, and adaptive streaming automatically

### 3. Stripe — Payments
⚠️ **HIGH-RISK WARNING**: Stripe classifies gambling-adjacent platforms as high-risk merchants.
You MUST contact Stripe's risk team before going live. Alternatives if Stripe declines:
- **Paddle** — handles merchant-of-record, more lenient with digital content
- **Coinbase Commerce** — crypto only, no gambling restrictions
- **PayPro Global** — high-risk specialist

Steps if approved:
- Create account at https://stripe.com
- Get API keys from dashboard
- Create a Product → Price (recurring, monthly, e.g. $9.99) → copy `STRIPE_SUBSCRIPTION_PRICE_ID`
- Set up webhook endpoint `https://yourdomain.com/payments/webhook`
  - Subscribe to: `checkout.session.completed`
  - Copy `STRIPE_WEBHOOK_SECRET`

### 4. PostgreSQL
- Install locally or use Railway/Supabase/Neon
- Create database named `highroller`
- Update `DATABASE_URL` in `.env`

### 5. Cloudflare
- Point your domain's nameservers to Cloudflare
- Enable proxy (orange cloud) for CDN caching
- No special config needed — Mux CDN handles video delivery

---

## Local Development

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # Mac/Linux
pip install -r requirements.txt
cp .env.example .env           # fill in your keys
alembic upgrade head           # run migrations
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local   # fill in your keys
npm run dev
```

Open http://localhost:3000

---

## Project Structure

```
gambling-platform/
├── frontend/
│   ├── app/
│   │   ├── page.tsx                  # Home feed
│   │   ├── video/[id]/page.tsx       # Video player
│   │   ├── clips/page.tsx            # TikTok-style clip feed
│   │   ├── upload/page.tsx           # Upload VODs & clips
│   │   ├── search/page.tsx           # Search
│   │   ├── creator/[username]/       # Creator profile
│   │   ├── admin/page.tsx            # Admin verification panel
│   │   ├── sponsorships/page.tsx     # Sponsorship marketplace
│   │   └── subscribe/[creatorId]/    # Premium subscription checkout
│   ├── components/
│   │   ├── layout/                   # Navbar, Sidebar
│   │   ├── ui/VideoCard.tsx          # Video thumbnail card
│   │   └── feed/CategoryFilter.tsx   # Category pill filter
│   ├── lib/api.ts                    # All API calls
│   ├── hooks/useAuthToken.ts         # Clerk JWT → axios
│   └── middleware.ts                 # Clerk route protection
│
└── backend/
    ├── main.py                       # FastAPI app entry point
    ├── core/
    │   ├── config.py                 # Settings from .env
    │   ├── database.py               # Async SQLAlchemy engine
    │   └── auth.py                   # Clerk JWT verification
    ├── models/models.py              # All DB models
    ├── routers/
    │   ├── videos.py                 # Video CRUD, likes, comments
    │   ├── clips.py                  # Clips feed
    │   ├── upload.py                 # Mux upload URL + record creation
    │   ├── channels.py               # Creator profiles + subscribe
    │   ├── search.py                 # Full-text search
    │   ├── affiliate.py              # Click tracking (15% cut)
    │   ├── payments.py               # Stripe subscriptions + boosts
    │   ├── admin.py                  # Verify/reject creators
    │   ├── sponsorships.py           # Sponsorship marketplace
    │   └── clerk_webhook.py          # Auto-sync new users
    └── migrations/
        └── versions/001_initial.py   # Full DB schema
```

---

## Key Features

### Affiliate Tracking
- Creator pastes casino affiliate URL on upload
- Platform records every click in `affiliate_clicks` table with hashed IP
- 15% platform cut tracked via `platform_cut` field (wire this to your affiliate network's postback)

### Promoted Clips
- Creator pays via Stripe → `$1/day` promotion
- `Video.is_promoted = True` + `promoted_until` timestamp
- Home feed shows promoted strip first

### Verified Creators
- Creator applies → admin sees pending list at `/admin`
- On approval: DB `is_verified = True` + Clerk public metadata updated
- Verified badge shown across platform, priority in feed algorithm

### TikTok Clip Feed
- Vertical snap-scroll at `/clips`
- Supports both 9:16 (vertical) and 16:9 (horizontal) clips
- Auto-plays active clip, mutes others

### Admin Panel
- `/admin` route — only accessible if Clerk public metadata `role: "admin"`
- Approve/reject creator verification applications
- Approval syncs back to Clerk via REST API

---

## Deployment

**Backend**: Deploy to Railway, Render, or Fly.io
```bash
# Fly.io example
fly launch
fly secrets set DATABASE_URL=... CLERK_SECRET_KEY=... MUX_TOKEN_ID=... etc
fly deploy
```

**Frontend**: Deploy to Vercel
```bash
vercel deploy
# Add env vars in Vercel dashboard
```

Run migrations on deploy:
```bash
alembic upgrade head
```
