#!/usr/bin/env python3
"""
KickWatch Content Seeder
========================
Seeds the database with realistic Kick gambling creator profiles and actual
video content ingested from YouTube via Mux URL ingest.

HOW IT WORKS
------------
1. Uses yt-dlp (must be installed: pip install yt-dlp) to extract DIRECT CDN
   streaming URLs from YouTube — no files are downloaded.
2. Passes those CDN URLs to Mux's "create asset from URL" API for ingest.
3. Waits for Mux to process each video, then inserts the DB records.

REQUIREMENTS
------------
    pip install yt-dlp mux-python sqlalchemy asyncpg psycopg2-binary python-dotenv

Run from the backend directory:
    cd E:\Kick\backend
    python scripts/seed_content.py

It reads env vars from .env automatically.
"""

import os, sys, time, uuid, asyncio, subprocess, json, re, argparse
from datetime import datetime, timedelta
from pathlib import Path

# ── Load .env ─────────────────────────────────────────────────────────────────
try:
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).parent.parent / ".env")
except ImportError:
    pass

MUX_TOKEN_ID     = os.getenv("MUX_TOKEN_ID", "")
MUX_TOKEN_SECRET = os.getenv("MUX_TOKEN_SECRET", "")
DATABASE_URL     = os.getenv("DATABASE_URL", "")

if not MUX_TOKEN_ID or not MUX_TOKEN_SECRET:
    sys.exit("❌  Set MUX_TOKEN_ID and MUX_TOKEN_SECRET in .env")
if not DATABASE_URL:
    sys.exit("❌  Set DATABASE_URL in .env")

# Convert asyncpg URL to sync psycopg2 URL for the seed script
DB_SYNC_URL = DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://").replace("postgresql+psycopg2://", "postgresql://")

# ── Mux client ────────────────────────────────────────────────────────────────
import mux_python
mux_cfg = mux_python.Configuration()
mux_cfg.username = MUX_TOKEN_ID
mux_cfg.password = MUX_TOKEN_SECRET

# ── Streamers + content to seed ───────────────────────────────────────────────
# YouTube search queries → each becomes one video on the platform.
# yt-dlp searches YouTube and grabs the top result for each query.
CREATORS = [
    {
        "id": "seed_roshtein",
        "username": "roshtein",
        "display_name": "Roshtein",
        "bio": "Swedish slots streamer. Biggest wins on the internet. #1 on Kick.",
        "kick_url": "https://kick.com/roshtein",
        "is_verified": True,
        "avatar": "https://i.pravatar.cc/150?u=roshtein",
        "subscriber_count": 892000,
        "total_views": 48000000,
        "videos": [
            {
                "title": "INSANE $24,000,000 WIN on Gates of Olympus — Biggest Slot Win Ever",
                "description": "You won't believe this. Gates of Olympus hit x5000 multiplier on a max bet. Absolutely unreal session on Stake.com.",
                "category": "Slots",
                "tags": "slots,gates of olympus,big win,stake,pragmatic play",
                "views": 4200000,
                "likes": 180000,
                "duration": 1247,
                "search": "roshtein biggest win gates of olympus x5000",
            },
            {
                "title": "Sweet Bonanza $2.3M Win — Candy Raining Down on Stake",
                "description": "Sweet Bonanza going absolutely crazy. Watch this bonus buy turn into something special.",
                "category": "Slots",
                "tags": "slots,sweet bonanza,bonus buy,stake,pragmatic",
                "views": 2100000,
                "likes": 94000,
                "duration": 843,
                "search": "roshtein sweet bonanza big win 2023",
            },
        ],
    },
    {
        "id": "seed_trainwreck",
        "username": "trainwreckstv",
        "display_name": "Trainwreckstv",
        "bio": "The biggest gambling streamer on the planet. $360M+ wagered on Stake. Kick exclusive.",
        "kick_url": "https://kick.com/trainwreckstv",
        "is_verified": True,
        "avatar": "https://i.pravatar.cc/150?u=trainwreck",
        "subscriber_count": 1240000,
        "total_views": 92000000,
        "videos": [
            {
                "title": "Trainwreck Hits $18,000,000 Slot Win LIVE — Crowd Goes Insane",
                "description": "The moment Trainwreck hit the biggest slot win of his life live on stream. Chat erupts.",
                "category": "Slots",
                "tags": "trainwreck,slot win,stake,live reaction,gambling",
                "views": 8900000,
                "likes": 412000,
                "duration": 673,
                "search": "trainwreckstv biggest slot win reaction 2023",
            },
            {
                "title": "Sports Betting $500k Parlay HITS — Trainwreck Goes Mental",
                "description": "7-leg NFL parlay comes in. $500,000 profit. This is what Kick gambling looks like.",
                "category": "Sports Betting",
                "tags": "trainwreck,parlay,nfl,sports betting,kick",
                "views": 3400000,
                "likes": 156000,
                "duration": 521,
                "search": "trainwreckstv parlay win sports betting 2023",
            },
        ],
    },
    {
        "id": "seed_xqc",
        "username": "xqcow",
        "display_name": "xQc",
        "bio": "Felix. Former Overwatch League pro turned full-time chaos machine. Gambling, gaming, variety.",
        "kick_url": "https://kick.com/xqc",
        "is_verified": True,
        "avatar": "https://i.pravatar.cc/150?u=xqcow",
        "subscriber_count": 3100000,
        "total_views": 180000000,
        "videos": [
            {
                "title": "xQc $200,000 Casino Session — Watch Me Lose It All and Win It Back",
                "description": "The full uncut xQc gambling arc. Blackjack, slots, roulette — everything goes in this one.",
                "category": "Slots",
                "tags": "xqc,gambling,casino,kick,stake,blackjack",
                "views": 12000000,
                "likes": 540000,
                "duration": 4821,
                "search": "xQc gambling casino session biggest wins 2023",
            },
            {
                "title": "xQc Hits MAX WIN on Book of Dead — 'This is UNREAL'",
                "description": "Out of nowhere, Book of Dead pays out x5000. xQc loses his mind and so does chat.",
                "category": "Slots",
                "tags": "xqc,book of dead,max win,slot,kick",
                "views": 5600000,
                "likes": 231000,
                "duration": 387,
                "search": "xQc book of dead max win reaction",
            },
        ],
    },
    {
        "id": "seed_stakeclips",
        "username": "stakeclips",
        "display_name": "StakeClips",
        "bio": "Best Stake.com clips from top streamers. Daily uploads of the biggest gambling moments.",
        "kick_url": "https://kick.com/stakeclips",
        "is_verified": False,
        "avatar": "https://i.pravatar.cc/150?u=stakeclips",
        "subscriber_count": 234000,
        "total_views": 14000000,
        "videos": [
            {
                "title": "Top 10 BIGGEST Casino Wins on Kick This Month",
                "description": "Compilation of the 10 most insane wins on Kick gambling streams. Roshtein, xQc, Trainwreck and more.",
                "category": "Slots",
                "tags": "compilation,biggest wins,kick,gambling,slots",
                "views": 1800000,
                "likes": 72000,
                "duration": 1143,
                "search": "biggest casino wins compilation kick gambling 2023",
            },
        ],
    },
    {
        "id": "seed_nickslots",
        "username": "nickslots",
        "display_name": "Nick Slots",
        "bio": "UK-based slots streamer. £100 to £10k challenges. Daily uploads.",
        "kick_url": "https://kick.com/nickslots",
        "is_verified": True,
        "avatar": "https://i.pravatar.cc/150?u=nickslots",
        "subscriber_count": 445000,
        "total_views": 28000000,
        "videos": [
            {
                "title": "£100 to £10,000 Challenge — Episode 47 (Insane Comeback)",
                "description": "Down to my last £200 and hit back-to-back bonuses on Fishin' Frenzy. Watch the comeback.",
                "category": "Slots",
                "tags": "nick slots,challenge,fishin frenzy,uk slots,100 to 10000",
                "views": 920000,
                "likes": 38000,
                "duration": 2134,
                "search": "nick slots 100 to 10000 challenge comeback win",
            },
        ],
    },
    {
        "id": "seed_slotman",
        "username": "slotmanuk",
        "display_name": "Slotman",
        "bio": "Bonus buys, high rollers, and the craziest slot sessions on Kick.",
        "kick_url": "https://kick.com/slotman",
        "is_verified": True,
        "avatar": "https://i.pravatar.cc/150?u=slotman",
        "subscriber_count": 312000,
        "total_views": 21000000,
        "videos": [
            {
                "title": "Bonus Buy £5,000 Session — Pragmatic Play Megaways Goes CRAZY",
                "description": "£5k in bonus buys on Big Bass Megaways and Gates of Olympus. What a session.",
                "category": "Slots",
                "tags": "slotman,bonus buy,big bass,gates of olympus,pragmatic",
                "views": 680000,
                "likes": 29000,
                "duration": 1876,
                "search": "slotman bonus buy big win gates of olympus pragmatic",
            },
        ],
    },
]

# ── yt-dlp URL extraction ─────────────────────────────────────────────────────
def get_video_url(search_query: str) -> str | None:
    """Use yt-dlp to extract a direct CDN URL from the top YouTube result."""
    print(f"  🔍 Searching: {search_query[:60]}...")
    try:
        result = subprocess.run(
            [
                "yt-dlp",
                "--get-url",
                "--format", "best[height<=720][ext=mp4]/best[height<=720]/best",
                "--no-playlist",
                "--no-warnings",
                f"ytsearch1:{search_query}",
            ],
            capture_output=True, text=True, timeout=60,
        )
        url = result.stdout.strip().split("\n")[0]
        if url and url.startswith("http"):
            print(f"  ✓ Got CDN URL ({url[:60]}...)")
            return url
        print(f"  ✗ No URL extracted")
        return None
    except (subprocess.TimeoutExpired, FileNotFoundError) as e:
        print(f"  ✗ yt-dlp error: {e}")
        return None


# ── Mux asset creation ────────────────────────────────────────────────────────
def create_mux_asset(video_url: str) -> tuple[str, str] | None:
    """Create a Mux asset from a URL. Returns (asset_id, playback_id)."""
    with mux_python.ApiClient(mux_cfg) as client:
        api = mux_python.AssetsApi(client)
        try:
            body = mux_python.CreateAssetRequest(
                input=[mux_python.InputSettings(url=video_url)],
                playback_policy=[mux_python.PlaybackPolicy.PUBLIC],
            )
            resp = api.create_asset(body)
            asset = resp.data
            print(f"  ✓ Mux asset created: {asset.id}")
            return asset.id, asset.id  # playback_id comes after processing
        except Exception as e:
            print(f"  ✗ Mux error: {e}")
            return None


def wait_for_mux_asset(asset_id: str, timeout: int = 300) -> str | None:
    """Poll until the Mux asset is ready. Returns playback_id."""
    with mux_python.ApiClient(mux_cfg) as client:
        api = mux_python.AssetsApi(client)
        start = time.time()
        while time.time() - start < timeout:
            try:
                resp = api.get_asset(asset_id)
                asset = resp.data
                if asset.status == "ready":
                    pb = asset.playback_ids[0].id if asset.playback_ids else None
                    print(f"  ✓ Mux ready — playback_id: {pb}")
                    return pb
                elif asset.status == "errored":
                    print(f"  ✗ Mux asset errored")
                    return None
                else:
                    print(f"  ⏳ Mux status: {asset.status} ({int(time.time()-start)}s)")
                    time.sleep(8)
            except Exception as e:
                print(f"  ✗ Poll error: {e}")
                time.sleep(5)
    print(f"  ✗ Timed out waiting for Mux asset")
    return None


# ── Database seeding ──────────────────────────────────────────────────────────
def seed_database(records: list[dict]):
    """Insert users and videos into Postgres using raw SQL (no async needed)."""
    try:
        import psycopg2
    except ImportError:
        print("Installing psycopg2...")
        subprocess.run([sys.executable, "-m", "pip", "install", "psycopg2-binary", "-q"])
        import psycopg2

    conn = psycopg2.connect(DB_SYNC_URL)
    cur = conn.cursor()

    for rec in records:
        user = rec["user"]
        print(f"\n  👤 Inserting user: {user['display_name']}")
        cur.execute("""
            INSERT INTO users (id, username, display_name, avatar, bio, kick_url, is_verified,
                               subscriber_count, total_views, created_at)
            VALUES (%(id)s, %(username)s, %(display_name)s, %(avatar)s, %(bio)s, %(kick_url)s,
                    %(is_verified)s, %(subscriber_count)s, %(total_views)s, NOW())
            ON CONFLICT (id) DO UPDATE SET
                display_name = EXCLUDED.display_name,
                subscriber_count = EXCLUDED.subscriber_count,
                total_views = EXCLUDED.total_views
        """, user)

        for vid in rec["videos"]:
            vid_id = str(uuid.uuid4())
            print(f"  🎬 Inserting video: {vid['title'][:50]}")
            cur.execute("""
                INSERT INTO videos (id, creator_id, title, description, category, tags,
                                    mux_asset_id, mux_playback_id, duration, views, likes,
                                    created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT DO NOTHING
            """, (
                vid_id,
                user["id"],
                vid["title"],
                vid["description"],
                vid["category"],
                vid["tags"],
                vid.get("mux_asset_id"),
                vid.get("mux_playback_id"),
                vid["duration"],
                vid["views"],
                vid["likes"],
                datetime.utcnow() - timedelta(days=vid.get("days_ago", 7)),
            ))

    conn.commit()
    cur.close()
    conn.close()
    print("\n  ✓ Database seeded successfully!")


# ── Main ──────────────────────────────────────────────────────────────────────
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--skip-video", action="store_true",
                        help="Seed DB records only, skip Mux video upload (uses placeholder playback IDs)")
    args = parser.parse_args()

    print("\n╔══════════════════════════════════════════╗")
    print("║   KickWatch Content Seeder               ║")
    print("╚══════════════════════════════════════════╝\n")

    records = []

    for creator in CREATORS:
        print(f"\n{'─'*50}")
        print(f"🎮 Processing: {creator['display_name']}")
        print(f"{'─'*50}")

        user_rec = {
            "id": creator["id"],
            "username": creator["username"],
            "display_name": creator["display_name"],
            "bio": creator["bio"],
            "kick_url": creator["kick_url"],
            "is_verified": creator["is_verified"],
            "avatar": creator["avatar"],
            "subscriber_count": creator["subscriber_count"],
            "total_views": creator["total_views"],
        }

        video_recs = []
        for i, vid in enumerate(creator["videos"]):
            print(f"\n  Video {i+1}: {vid['title'][:55]}...")

            mux_asset_id = None
            mux_playback_id = None

            if not args.skip_video:
                # Get direct CDN URL via yt-dlp
                cdn_url = get_video_url(vid["search"])
                if cdn_url:
                    result = create_mux_asset(cdn_url)
                    if result:
                        mux_asset_id, _ = result
                        mux_playback_id = wait_for_mux_asset(mux_asset_id, timeout=300)
            else:
                print("  ⏭  Skipping video upload (--skip-video flag)")

            video_recs.append({
                **vid,
                "mux_asset_id": mux_asset_id,
                "mux_playback_id": mux_playback_id,
                "days_ago": (i + 1) * 3,
            })

        records.append({"user": user_rec, "videos": video_recs})

    print(f"\n\n{'═'*50}")
    print("🗄  Seeding database...")
    print(f"{'═'*50}")
    seed_database(records)

    print("\n✅  Done! The following creators are now in KickWatch:")
    for c in CREATORS:
        video_count = len(c["videos"])
        print(f"   • {c['display_name']} (@{c['username']}) — {video_count} video{'s' if video_count != 1 else ''}")

    print("\n   Open kickwatch.vercel.app to see the content live.\n")


if __name__ == "__main__":
    main()
