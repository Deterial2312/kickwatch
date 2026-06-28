"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getVideos } from "@/lib/api";
import VideoCard from "@/components/ui/VideoCard";
import CategoryFilter from "@/components/feed/CategoryFilter";
import Link from "next/link";
import { Play, TrendingUp, Users, Eye, ChevronRight, Zap } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const MUX_DEMO_IDS = [
  "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW",
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
  "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW",
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
  "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW",
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
  "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW",
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
  "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW",
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
  "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW",
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
];

const DEMO: any[] = Array.from({ length: 12 }, (_, i) => ({
  id: `demo-${i}`,
  title: [
    "INSANE $200,000 Slot Session — Book of Dead Megaways",
    "Sports Betting MASTERCLASS — £50k Parlay Win",
    "Poker Tournament Final Table — $500k Prize Pool",
    "Crash Game Strategy — How I turned $1k into $48k",
    "LIVE Blackjack — £100 to £10,000 Challenge",
    "Roulette System that ACTUALLY Works — Big Win",
    "Stake.com Slots — Insane Bonus Buy Session",
    "UFC 300 Betting — Every Fight Called Correctly",
    "Baccarat Winning Strategy — $75k Session",
    "Gates of Olympus Bonus — x5000 MAX WIN",
    "Sports Betting Accumulator — 15 Fold Winner",
    "Pragmatic Play New Slots — Day 1 Session",
  ][i],
  thumbnail: null,
  mux_playback_id: MUX_DEMO_IDS[i],
  views: [4200000,1800000,920000,650000,480000,390000,310000,280000,220000,190000,150000,120000][i],
  duration: [7240,3610,5400,2890,8100,1820,4320,6700,3200,1560,4800,9100][i],
  category: ["Slots","Sports Betting","Poker","Crash Games","Blackjack","Roulette","Slots","Sports Betting","Baccarat","Slots","Sports Betting","Slots"][i],
  creator: {
    username: ["slotking","casinopro","pokerface","crashmaster","boblive","roulettekid","stakeclips","bettingpro","baccaratking","olympusman","accahunter","pragpro"][i],
    display_name: ["SlotKing","CasinoPro","PokerFace","CrashMaster","Bob Live","RouletteKid","StakeClips","BettingPro","BaccaratKing","OlympusMan","AccaHunter","PragPro"][i],
    avatar: null,
    is_verified: i < 6,
  },
  created_at: new Date(Date.now() - [1,3,7,14,2,5,10,21,4,8,1,6][i] * 86400000).toISOString(),
  is_promoted: i === 0,
}));

function fmtViews(n: number) {
  if (n >= 1_000_000) return `${(n/1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n/1_000).toFixed(0)}K`;
  return String(n);
}

function fmtDur(s: number) {
  const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), sec = s%60;
  return h ? `${h}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}` : `${m}:${String(sec).padStart(2,"0")}`;
}

function Skeleton() {
  return (
    <div className="flex flex-col gap-3 animate-pulse">
      <div className="aspect-video rounded-xl bg-yt-surface" />
      <div className="flex gap-3">
        <div className="w-9 h-9 rounded-full bg-yt-surface shrink-0" />
        <div className="flex-1 space-y-2 pt-0.5">
          <div className="h-3.5 bg-yt-surface rounded w-full" />
          <div className="h-3.5 bg-yt-surface rounded w-5/6" />
          <div className="h-3 bg-yt-surface rounded w-1/2" />
        </div>
      </div>
    </div>
  );
}

function HeroBanner({ video }: { video: any }) {
  const thumb = video.mux_playback_id
    ? `https://image.mux.com/${video.mux_playback_id}/thumbnail.jpg?width=1280&height=720&fit_mode=smartcrop`
    : null;

  return (
    <Link href={`/video/${video.id}`} className="group relative block w-full overflow-hidden rounded-2xl mb-6" style={{aspectRatio:"21/8"}}>
      {/* Background image */}
      {thumb ? (
        <img src={thumb} alt={video.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
      ) : (
        <div className="absolute inset-0" style={{background:"linear-gradient(135deg,#0d2e04,#1a5c07,#0f1a0f)"}} />
      )}

      {/* Gradient overlays */}
      <div className="absolute inset-0" style={{background:"linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.15) 100%)"}} />
      <div className="absolute inset-0" style={{background:"linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)"}} />

      {/* Green glow accent */}
      <div className="absolute top-0 left-0 w-1 h-full" style={{background:"linear-gradient(to bottom,#53FC18,#2d8a0e)"}} />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10 md:max-w-[60%]">
        {/* Badges */}
        <div className="flex items-center gap-2 mb-3">
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-black"
            style={{background:"#53FC18"}}>
            <Zap size={9} fill="currentColor" /> Featured
          </span>
          {video.category && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
              style={{background:"rgba(255,255,255,0.12)", color:"#f1f1f1", border:"1px solid rgba(255,255,255,0.2)"}}>
              {video.category}
            </span>
          )}
        </div>

        <h2 className="text-2xl md:text-4xl font-black text-white leading-tight mb-3 drop-shadow-lg">
          {video.title}
        </h2>

        <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-white/70">
          <span className="font-semibold text-white/90">{video.creator?.display_name}</span>
          <span>·</span>
          <span className="flex items-center gap-1"><Eye size={13} /> {fmtViews(video.views || 0)} views</span>
          <span>·</span>
          <span>{formatDistanceToNow(new Date(video.created_at), { addSuffix: true })}</span>
          {video.duration > 0 && <><span>·</span><span>{fmtDur(video.duration)}</span></>}
        </div>

        {/* Play button */}
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-black text-black transition-all group-hover:scale-105"
            style={{background:"linear-gradient(135deg,#53FC18,#3dd10e)", boxShadow:"0 4px 20px rgba(83,252,24,0.4)"}}
          >
            <Play size={16} fill="currentColor" /> Watch Now
          </div>
        </div>
      </div>

      {/* Duration badge */}
      {video.duration > 0 && (
        <span className="absolute top-4 right-4 px-2 py-1 rounded text-xs font-bold text-white"
          style={{background:"rgba(0,0,0,0.75)"}}>
          {fmtDur(video.duration)}
        </span>
      )}
    </Link>
  );
}

export default function HomePage() {
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("trending");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["videos", category, sort, page],
    queryFn: () => getVideos({ category, sort, page: String(page) }),
    retry: false,
  });

  const videos: any[] = data?.videos?.length ? data.videos : DEMO.filter(v => !category || v.category === category);
  const featuredVideo = videos[0];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Category chips + sort */}
      <div className="sticky top-14 z-40 border-b border-yt-border px-4 py-2.5 flex items-center gap-3" style={{background:"rgba(15,15,15,0.95)", backdropFilter:"blur(12px)"}}>
        <CategoryFilter active={category} onChange={(c) => { setCategory(c); setPage(1); }} />
        <div className="shrink-0 flex items-center gap-1 ml-auto">
          {(["trending","new","top"] as const).map(s => {
            const labels = { trending: "Hot", new: "New", top: "Top" };
            const icons = { trending: "🔥", new: "✨", top: "👑" };
            return (
              <button
                key={s}
                onClick={() => { setSort(s); setPage(1); }}
                aria-label={`Sort by ${labels[s]}`}
                aria-pressed={sort === s}
                className="px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-all"
                style={sort === s
                  ? {background:"rgba(83,252,24,0.15)", color:"#53FC18", border:"1px solid rgba(83,252,24,0.35)"}
                  : {background:"rgba(255,255,255,0.05)", color:"#aaa", border:"1px solid rgba(255,255,255,0.08)"}}
              >
                <span aria-hidden="true">{icons[s]}</span> {labels[s]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 py-6">
        {/* Hero banner — only show when not filtering by category */}
        {!isLoading && !category && featuredVideo && (
          <HeroBanner video={featuredVideo} />
        )}

        {/* Platform stats strip */}
        {!category && (
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { icon: <Eye size={15} />, label: "Total Views", value: "12M+" },
              { icon: <Users size={15} />, label: "Creators", value: "500+" },
              { icon: <TrendingUp size={15} />, label: "Videos", value: "2,400+" },
            ].map(({ icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 px-4 py-3 rounded-xl" style={{background:"rgba(83,252,24,0.04)", border:"1px solid rgba(83,252,24,0.1)"}}>
                <span style={{color:"#53FC18"}}>{icon}</span>
                <div>
                  <p className="text-base font-black text-yt-text">{value}</p>
                  <p className="text-[11px] text-yt-faint">{label}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Section header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-black text-yt-text flex items-center gap-2">
            {sort === "trending" && <><span style={{color:"#53FC18"}}>🔥</span> Trending Now</>}
            {sort === "new" && <><span style={{color:"#53FC18"}}>✨</span> Latest Uploads</>}
            {sort === "top" && <><span style={{color:"#53FC18"}}>👑</span> All-Time Top</>}
          </h2>
          <Link href="/search?sort=trending" className="flex items-center gap-1 text-xs text-yt-sub hover:text-yt-green transition-colors font-medium">
            See all <ChevronRight size={13} />
          </Link>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
            {Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
            {videos.map((v: any) => <VideoCard key={v.id} {...v} />)}
          </div>
        )}

        {!isLoading && data?.videos?.length === 0 && category && (
          <div className="flex flex-col items-center justify-center py-24 text-yt-sub gap-4">
            <span className="text-5xl">🎰</span>
            <p className="text-base font-medium text-yt-text">No videos in {category} yet</p>
            <Link href="/upload" className="flex items-center gap-2 px-4 py-2 rounded-full bg-yt-green text-[#0f0f0f] text-sm font-bold hover:opacity-90 transition-opacity">
              Be the first to upload
            </Link>
          </div>
        )}

        {/* Pagination */}
        {!isLoading && data?.has_more && (
          <div className="flex justify-center mt-8">
            <button
              onClick={() => setPage(p => p + 1)}
              className="px-8 py-3 rounded-full text-sm font-bold transition-all hover:scale-105"
              style={{background:"rgba(255,255,255,0.06)", color:"#f1f1f1", border:"1px solid rgba(255,255,255,0.12)"}}
            >
              Load more
            </button>
          </div>
        )}

        {/* Premium CTA banner */}
        {!isLoading && (
          <div className="mt-12 relative rounded-2xl overflow-hidden p-8 md:p-10 flex flex-col md:flex-row items-center gap-6" style={{background:"linear-gradient(135deg,#0a1f04,#0d2e04,#0f0f0f)", border:"1px solid rgba(83,252,24,0.2)"}}>
            <div className="absolute inset-0 pointer-events-none" style={{background:"radial-gradient(ellipse at 20% 50%, rgba(83,252,24,0.08), transparent 60%)"}} />
            <div className="relative flex-1 text-center md:text-left">
              <p className="text-xs font-black uppercase tracking-widest mb-2" style={{color:"#53FC18"}}>KickWatch Premium</p>
              <h3 className="text-2xl md:text-3xl font-black text-white mb-2">Go ad-free. Watch more.</h3>
              <p className="text-sm text-white/60 max-w-md">Get early access to new drops, zero ads, premium-only streams, and support your favourite creators directly.</p>
            </div>
            <div className="relative shrink-0 flex flex-col items-center gap-3">
              <Link
                href="/premium"
                className="px-8 py-3 rounded-full font-black text-black text-sm transition-all hover:scale-105"
                style={{background:"linear-gradient(135deg,#53FC18,#3dd10e)", boxShadow:"0 4px 24px rgba(83,252,24,0.35)"}}
              >
                Get Premium — from $4.99/mo
              </Link>
              <p className="text-[11px] text-white/40">Cancel anytime · Powered by Stripe</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
