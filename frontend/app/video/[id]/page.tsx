"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import MuxPlayer from "@mux/mux-player-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import {
  ThumbsUp, Share2, ExternalLink, CheckCircle,
  MessageSquare, Send, Eye, Bell, Flag, ChevronDown, ChevronUp,
} from "lucide-react";
import { getVideo, likeVideo, getComments, postComment, trackAffiliate, getVideos } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";

const DEMO_VIDEOS: Record<string, any> = Object.fromEntries(
  Array.from({ length: 12 }, (_, i) => [
    `demo-${i}`,
    {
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
      description: "Premium gambling content. Sign up to KickWatch to upload your own streams, clips, and highlights.",
      category: ["Slots","Sports Betting","Poker","Crash Games","Blackjack","Roulette","Slots","Sports Betting","Baccarat","Slots","Sports Betting","Slots"][i],
      tags: ["slots", "casino", "gambling"],
      mux_playback_id: i % 2 === 0 ? "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW" : "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
      views: [4200000,1800000,920000,650000,480000,390000,310000,280000,220000,190000,150000,120000][i],
      likes: [180000,94000,38000,29000,21000,17000,14000,12000,10000,9000,7000,6000][i],
      duration: [7240,3610,5400,2890,8100,1820,4320,6700,3200,1560,4800,9100][i],
      affiliate_url: null,
      user_liked: false,
      created_at: new Date(Date.now() - [1,3,7,14,2,5,10,21,4,8,1,6][i] * 86400000).toISOString(),
      creator: {
        username: ["slotking","casinopro","pokerface","crashmaster","boblive","roulettekid","stakeclips","bettingpro","baccaratking","olympusman","accahunter","pragpro"][i],
        display_name: ["SlotKing","CasinoPro","PokerFace","CrashMaster","Bob Live","RouletteKid","StakeClips","BettingPro","BaccaratKing","OlympusMan","AccaHunter","PragPro"][i],
        avatar: null,
        is_verified: i < 6,
        subscriber_count: [892000,540000,310000,220000,185000,143000,98000,76000,54000,43000,32000,28000][i],
        bio: "Gambling streamer. Find me on Kick.",
        kick_url: "https://kick.com/",
      },
    },
  ])
);

function KickLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 2h4v6.5l4-6.5h5l-5 8 5.5 12H10L7 14.5 6 16v6H2V2Z"/>
      <path d="M16 2h4v8l-4-4v-4ZM16 14l4-4v12h-4v-8Z"/>
    </svg>
  );
}

function fmtViews(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

function fmtDur(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h) return `${h}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
  return `${m}:${String(sec).padStart(2,"0")}`;
}

export default function VideoPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const { user } = useUser();
  const [comment, setComment] = useState("");
  const [descExpanded, setDescExpanded] = useState(false);
  const isDemo = id?.startsWith("demo-");

  const { data: apiVideo, isLoading } = useQuery({
    queryKey: ["video", id],
    queryFn: () => getVideo(id),
    enabled: !isDemo,
  });
  const { data: comments } = useQuery({
    queryKey: ["comments", id],
    queryFn: () => getComments(id),
    enabled: !isDemo,
  });
  const { data: suggestedData } = useQuery({
    queryKey: ["videos", "suggested"],
    queryFn: () => getVideos({ sort: "trending" }),
  });
  const likeMut = useMutation({
    mutationFn: () => likeVideo(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["video", id] }),
  });
  const commentMut = useMutation({
    mutationFn: () => postComment(id, comment),
    onSuccess: () => { setComment(""); qc.invalidateQueries({ queryKey: ["comments", id] }); },
  });

  const video = apiVideo ?? (isDemo ? DEMO_VIDEOS[id] : null);
  const suggested = (suggestedData?.videos ?? Object.values(DEMO_VIDEOS)).filter((v: any) => v.id !== id).slice(0, 12);

  async function handleAffiliate() {
    if (!video?.affiliate_url) return;
    await trackAffiliate(id);
    window.open(video.affiliate_url, "_blank", "noopener");
  }

  if (isLoading && !isDemo) return (
    <div className="max-w-[1600px] mx-auto px-4 py-6 animate-pulse">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 space-y-4">
          <div className="aspect-video rounded-xl bg-yt-surface" />
          <div className="h-7 bg-yt-surface rounded w-3/4" />
          <div className="h-4 bg-yt-surface rounded w-1/3" />
        </div>
        <div className="hidden lg:block w-[360px] shrink-0 space-y-3">
          {Array.from({length:5}).map((_,i) => (
            <div key={i} className="flex gap-3">
              <div className="w-[168px] aspect-video rounded-lg bg-yt-surface shrink-0" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-4 bg-yt-surface rounded w-full" />
                <div className="h-3 bg-yt-surface rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (!video) return (
    <div className="flex items-center justify-center min-h-[60vh] text-yt-sub text-lg">
      Video not found.
    </div>
  );

  const initials = video.creator?.display_name?.[0]?.toUpperCase() ?? "?";

  return (
    <div className="min-h-screen bg-yt-bg">
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-4">
        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* ── LEFT COLUMN ── */}
          <div className="flex-1 min-w-0 w-full">

            {/* Player — fills container, no black bars */}
            <div
              className="w-full aspect-video rounded-xl overflow-hidden bg-black"
              style={{boxShadow: "0 4px 32px rgba(0,0,0,0.6)"}}
            >
              <MuxPlayer
                playbackId={video.mux_playback_id}
                metadata={{ video_title: video.title }}
                style={{ width: "100%", height: "100%", display: "block", "--media-object-fit": "cover" } as any}
                accentColor="#53FC18"
                streamType="on-demand"
              />
            </div>

            {/* Category pill */}
            {video.category && (
              <div className="mt-3">
                <Link
                  href={`/search?category=${video.category}`}
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase transition-colors"
                  style={{background: "rgba(83,252,24,0.12)", color: "#53FC18", border: "1px solid rgba(83,252,24,0.25)"}}
                >
                  {video.category}
                </Link>
              </div>
            )}

            {/* Title */}
            <h1 className="text-lg sm:text-xl md:text-2xl font-black text-yt-text leading-tight mt-2 mb-3 tracking-tight break-words">
              {video.title}
            </h1>

            {/* Stats row */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 pb-4" style={{borderBottom: "1px solid rgba(255,255,255,0.07)"}}>
              <div className="flex items-center gap-3 text-sm text-yt-sub">
                <span className="flex items-center gap-1.5 font-medium">
                  <Eye size={14} className="text-yt-faint" />
                  {(video.views || 0).toLocaleString()} views
                </span>
                <span className="text-yt-border">·</span>
                <span>{formatDistanceToNow(new Date(video.created_at), { addSuffix: true })}</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => !isDemo && likeMut.mutate()}
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all duration-200"
                  style={video.user_liked
                    ? {background: "rgba(83,252,24,0.18)", border: "1px solid rgba(83,252,24,0.5)", color: "#53FC18", boxShadow: "0 0 16px rgba(83,252,24,0.2)"}
                    : {background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#f1f1f1"}}
                >
                  <ThumbsUp size={14} />
                  {(video.likes || 0).toLocaleString()}
                </button>
                <button
                  onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Link copied!"); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all duration-200"
                  style={{background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#f1f1f1"}}
                >
                  <Share2 size={14} /> Share
                </button>
                <button
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0"
                  style={{background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#717171"}}
                >
                  <Flag size={13} />
                </button>
              </div>
            </div>

            {/* Creator row + Subscribe */}
            <div
              className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl mb-4"
              style={{background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)"}}
            >
              <div className="flex items-center gap-4 min-w-0">
                <Link href={`/creator/${video.creator?.username}`} className="shrink-0">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center font-black text-lg text-black shrink-0"
                    style={{background: "linear-gradient(135deg, #53FC18, #2d8a0e)"}}
                  >
                    {video.creator?.avatar
                      ? <Image src={video.creator.avatar} alt="" width={44} height={44} className="rounded-full object-cover w-11 h-11" />
                      : initials}
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/creator/${video.creator?.username}`} className="flex items-center gap-1.5 w-fit">
                    <span className="font-bold text-yt-text text-sm hover:text-yt-green transition-colors">
                      {video.creator?.display_name}
                    </span>
                    {video.creator?.is_verified && <CheckCircle size={13} className="text-yt-green shrink-0" />}
                  </Link>
                  <p className="text-xs text-yt-sub mt-0.5">{(video.creator?.subscriber_count || 0).toLocaleString()} subscribers</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap sm:ml-auto">
                <button
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold text-black transition-all"
                  style={{background: "#f1f1f1"}}
                >
                  <Bell size={12} /> Subscribe
                </button>
                {video.creator?.kick_url && (
                  <a
                    href={video.creator.kick_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold text-black transition-all"
                    style={{background: "linear-gradient(135deg, #53FC18, #3dd10e)", boxShadow: "0 0 20px rgba(83,252,24,0.25)"}}
                  >
                    <KickLogo size={14} /> Watch on Kick
                  </a>
                )}
              </div>
            </div>

            {/* Affiliate / Donate */}
            {video.affiliate_url && (
              <div
                className="rounded-2xl p-4 mb-4"
                style={{background: "linear-gradient(135deg, rgba(234,179,8,0.12), rgba(234,179,8,0.04))", border: "1px solid rgba(234,179,8,0.25)"}}
              >
                <p className="text-[10px] text-yellow-400 font-black uppercase tracking-[0.15em] mb-1">Casino Partner</p>
                <p className="text-sm font-bold text-yt-text mb-3">Play at the casino in this video</p>
                <button
                  onClick={handleAffiliate}
                  className="w-full py-2.5 font-black text-sm rounded-xl flex items-center justify-center gap-2 transition-all"
                  style={{background: "linear-gradient(135deg, #eab308, #ca8a04)", color: "#000"}}
                >
                  <ExternalLink size={14} /> Play Now — 18+
                </button>
                <p className="text-[10px] text-yt-faint text-center mt-2">Gamble responsibly. T&Cs apply.</p>
              </div>
            )}

            {/* Description */}
            {video.description && (
              <div
                className="rounded-2xl p-4 mb-4 cursor-pointer transition-all"
                style={{background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)"}}
                onClick={() => setDescExpanded(!descExpanded)}
              >
                <p className={`text-sm text-yt-sub leading-relaxed whitespace-pre-wrap ${!descExpanded ? "line-clamp-2" : ""}`}>
                  {video.description}
                </p>
                <button className="flex items-center gap-1 mt-2 text-xs text-yt-text font-semibold">
                  {descExpanded ? <><ChevronUp size={12} /> Show less</> : <><ChevronDown size={12} /> Show more</>}
                </button>
              </div>
            )}

            {/* Tags */}
            {video.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {video.tags.map((t: string) => (
                  <Link
                    key={t}
                    href={`/search?q=${encodeURIComponent(t)}`}
                    className="text-xs px-3 py-1.5 rounded-full font-semibold transition-all"
                    style={{background: "rgba(83,252,24,0.08)", color: "#53FC18", border: "1px solid rgba(83,252,24,0.2)"}}
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            )}

            {/* Comments */}
            <div>
              <h3 className="font-bold text-base text-yt-text mb-5 flex items-center gap-2">
                <MessageSquare size={16} style={{color: "#53FC18"}} />
                {comments?.length ?? 0} Comments
              </h3>

              <div className="flex gap-3 mb-6">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm text-black shrink-0"
                  style={{background: "linear-gradient(135deg, #53FC18, #2d8a0e)"}}
                >
                  {user?.imageUrl
                    ? <Image src={user.imageUrl} alt="" width={36} height={36} className="rounded-full object-cover w-9 h-9" />
                    : (user?.firstName?.[0] ?? user?.username?.[0] ?? "?")}
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && comment.trim() && commentMut.mutate()}
                    placeholder="Add a comment..."
                    className="w-full bg-transparent text-sm text-yt-text placeholder:text-yt-faint outline-none pb-2 transition-colors"
                    style={{borderBottom: "2px solid rgba(255,255,255,0.1)"}}
                    onFocus={e => (e.target.style.borderBottomColor = "#53FC18")}
                    onBlur={e => (e.target.style.borderBottomColor = "rgba(255,255,255,0.1)")}
                  />
                  {comment && (
                    <div className="flex justify-end gap-2 mt-2">
                      <button onClick={() => setComment("")} className="px-4 py-1.5 text-sm text-yt-sub hover:text-yt-text rounded-full transition-colors">
                        Cancel
                      </button>
                      <button
                        onClick={() => commentMut.mutate()}
                        disabled={!comment.trim() || commentMut.isPending}
                        className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-bold text-black rounded-full disabled:opacity-40 transition-all"
                        style={{background: "linear-gradient(135deg, #53FC18, #3dd10e)"}}
                      >
                        <Send size={11} /> Comment
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-5">
                {comments?.map((c: any) => (
                  <div key={c.id} className="flex gap-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                      style={{background: "rgba(83,252,24,0.15)", color: "#53FC18", border: "1px solid rgba(83,252,24,0.2)"}}
                    >
                      {c.user?.avatar
                        ? <Image src={c.user.avatar} alt="" width={32} height={32} className="rounded-full object-cover" />
                        : c.user?.display_name?.[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-bold text-yt-text">{c.user?.display_name}</span>
                        <span className="text-xs text-yt-faint">{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</span>
                      </div>
                      <p className="text-sm text-yt-sub leading-relaxed">{c.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── MOBILE-ONLY — Recommended videos below comments ── */}
            <div className="lg:hidden mt-8">
              <h3 className="text-sm font-bold text-yt-sub uppercase tracking-wider mb-3">Recommended</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {suggested.map((v: any) => (
                  <Link key={v.id} href={`/video/${v.id}`} className="flex gap-3 group">
                    <div className="relative w-[168px] aspect-video rounded-lg overflow-hidden shrink-0 bg-black">
                      {v.mux_playback_id ? (
                        <img
                          src={`https://image.mux.com/${v.mux_playback_id}/thumbnail.jpg?width=336&height=189&fit_mode=smartcrop`}
                          alt={v.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      ) : (
                        <div className="w-full h-full bg-yt-surface" />
                      )}
                      {v.duration > 0 && (
                        <span
                          className="absolute bottom-1 right-1 text-[10px] font-bold px-1.5 py-0.5 rounded"
                          style={{background: "rgba(0,0,0,0.85)", color: "#fff"}}
                        >
                          {fmtDur(v.duration)}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <p className="text-sm font-semibold text-yt-text line-clamp-2 leading-snug group-hover:text-yt-green transition-colors mb-1">
                        {v.title}
                      </p>
                      <p className="text-xs text-yt-sub flex items-center gap-1">
                        {v.creator?.display_name}
                        {v.creator?.is_verified && <CheckCircle size={10} className="text-yt-green" />}
                      </p>
                      <p className="text-xs text-yt-faint mt-0.5">
                        {fmtViews(v.views || 0)} views
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN — Suggested Videos (desktop/tablet only) ── */}
          <div className="hidden lg:block w-[360px] shrink-0 sticky top-20 self-start max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
            {/* Kick.com banner */}
            <a
              href="https://kick.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl mb-4 group transition-all"
              style={{background: "linear-gradient(135deg, rgba(83,252,24,0.12), rgba(83,252,24,0.04))", border: "1px solid rgba(83,252,24,0.25)"}}
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-black"
                style={{background: "linear-gradient(135deg, #53FC18, #3dd10e)"}}
              >
                <KickLogo size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-black text-yt-text group-hover:text-yt-green transition-colors">Watch live on Kick</p>
                <p className="text-xs text-yt-faint">kick.com</p>
              </div>
              <ExternalLink size={14} className="text-yt-faint ml-auto shrink-0 group-hover:text-yt-green transition-colors" />
            </a>

            <h3 className="text-sm font-bold text-yt-sub uppercase tracking-wider mb-3">Up Next</h3>
            <div className="space-y-3">
              {suggested.map((v: any) => (
                <Link key={v.id} href={`/video/${v.id}`} className="flex gap-3 group">
                  {/* Thumbnail */}
                  <div className="relative w-[168px] aspect-video rounded-lg overflow-hidden shrink-0 bg-black">
                    {v.mux_playback_id ? (
                      <img
                        src={`https://image.mux.com/${v.mux_playback_id}/thumbnail.jpg?width=336&height=189&fit_mode=smartcrop`}
                        alt={v.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    ) : (
                      <div className="w-full h-full bg-yt-surface" />
                    )}
                    {v.duration > 0 && (
                      <span
                        className="absolute bottom-1 right-1 text-[10px] font-bold px-1.5 py-0.5 rounded"
                        style={{background: "rgba(0,0,0,0.85)", color: "#fff"}}
                      >
                        {fmtDur(v.duration)}
                      </span>
                    )}
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0 pt-0.5">
                    <p className="text-sm font-semibold text-yt-text line-clamp-2 leading-snug group-hover:text-yt-green transition-colors mb-1">
                      {v.title}
                    </p>
                    <p className="text-xs text-yt-sub flex items-center gap-1">
                      {v.creator?.display_name}
                      {v.creator?.is_verified && <CheckCircle size={10} className="text-yt-green" />}
                    </p>
                    <p className="text-xs text-yt-faint mt-0.5">
                      {fmtViews(v.views || 0)} views
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
