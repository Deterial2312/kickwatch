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
import { getVideo, likeVideo, getComments, postComment, trackAffiliate } from "@/lib/api";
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
  const likeMut = useMutation({
    mutationFn: () => likeVideo(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["video", id] }),
  });
  const commentMut = useMutation({
    mutationFn: () => postComment(id, comment),
    onSuccess: () => { setComment(""); qc.invalidateQueries({ queryKey: ["comments", id] }); },
  });

  const video = apiVideo ?? (isDemo ? DEMO_VIDEOS[id] : null);

  async function handleAffiliate() {
    if (!video?.affiliate_url) return;
    await trackAffiliate(id);
    window.open(video.affiliate_url, "_blank", "noopener");
  }

  if (isLoading && !isDemo) return (
    <div className="max-w-[1400px] mx-auto px-4 py-6 animate-pulse space-y-4">
      <div className="aspect-video rounded-2xl bg-yt-surface" />
      <div className="h-8 bg-yt-surface rounded-xl w-3/4" />
      <div className="h-4 bg-yt-surface rounded w-1/3" />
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
      {/* ── PLAYER — full bleed ── */}
      <div className="w-full bg-black" style={{boxShadow: "0 4px 60px rgba(83,252,24,0.12)"}}>
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 pt-4 pb-0">
          <div className="xl:pr-[420px]">
            <div
              className="aspect-video w-full overflow-hidden"
              style={{borderRadius: "16px", boxShadow: "0 0 0 1px rgba(83,252,24,0.15), 0 8px 40px rgba(0,0,0,0.6)"}}
            >
              <MuxPlayer
                playbackId={video.mux_playback_id}
                metadata={{ video_title: video.title }}
                style={{ width: "100%", height: "100%", display: "block" }}
                accentColor="#53FC18"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── BODY ── */}
      <div className="max-w-[1600px] mx-auto px-4 md:px-6">
        <div className="flex flex-col xl:flex-row gap-8 pt-6">

          {/* LEFT */}
          <div className="flex-1 min-w-0">

            {/* Category pill */}
            {video.category && (
              <Link
                href={`/search?category=${video.category}`}
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase mb-3 transition-colors"
                style={{background: "rgba(83,252,24,0.12)", color: "#53FC18", border: "1px solid rgba(83,252,24,0.25)"}}
              >
                {video.category}
              </Link>
            )}

            {/* Title */}
            <h1 className="text-2xl md:text-3xl font-black text-yt-text leading-tight mb-4 tracking-tight">
              {video.title}
            </h1>

            {/* Stats + actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6" style={{borderBottom: "1px solid rgba(255,255,255,0.07)"}}>
              <div className="flex items-center gap-4 text-sm text-yt-sub">
                <span className="flex items-center gap-1.5 font-medium">
                  <Eye size={15} className="text-yt-faint" />
                  {(video.views || 0).toLocaleString()}
                </span>
                <span className="text-yt-border">·</span>
                <span>{formatDistanceToNow(new Date(video.created_at), { addSuffix: true })}</span>
              </div>

              <div className="flex items-center gap-2">
                {/* Like */}
                <button
                  onClick={() => !isDemo && likeMut.mutate()}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-200"
                  style={video.user_liked
                    ? {background: "rgba(83,252,24,0.18)", border: "1px solid rgba(83,252,24,0.5)", color: "#53FC18", boxShadow: "0 0 16px rgba(83,252,24,0.2)"}
                    : {background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#f1f1f1"}}
                >
                  <ThumbsUp size={15} />
                  {(video.likes || 0).toLocaleString()}
                </button>
                {/* Share */}
                <button
                  onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Link copied!"); }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-200"
                  style={{background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#f1f1f1"}}
                >
                  <Share2 size={15} /> Share
                </button>
                <button
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-colors"
                  style={{background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#717171"}}
                >
                  <Flag size={14} />
                </button>
              </div>
            </div>

            {/* Creator row */}
            <div
              className="flex items-center gap-4 p-4 rounded-2xl mb-5"
              style={{background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)"}}
            >
              <Link href={`/creator/${video.creator?.username}`} className="shrink-0">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center font-black text-lg text-black shrink-0"
                  style={{background: "linear-gradient(135deg, #53FC18, #2d8a0e)"}}
                >
                  {video.creator?.avatar
                    ? <Image src={video.creator.avatar} alt="" width={48} height={48} className="rounded-full object-cover w-12 h-12" />
                    : initials}
                </div>
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/creator/${video.creator?.username}`} className="flex items-center gap-1.5 w-fit">
                  <span className="font-bold text-yt-text text-base hover:text-yt-green transition-colors">
                    {video.creator?.display_name}
                  </span>
                  {video.creator?.is_verified && <CheckCircle size={15} className="text-yt-green shrink-0" />}
                </Link>
                <p className="text-xs text-yt-sub mt-0.5">{(video.creator?.subscriber_count || 0).toLocaleString()} subscribers</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-bold text-black transition-all duration-200"
                  style={{background: "#f1f1f1"}}
                >
                  <Bell size={13} /> Subscribe
                </button>
                {video.creator?.kick_url && (
                  <a
                    href={video.creator.kick_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-bold text-black transition-all duration-200"
                    style={{background: "linear-gradient(135deg, #53FC18, #3dd10e)", boxShadow: "0 0 20px rgba(83,252,24,0.25)"}}
                  >
                    <ExternalLink size={13} /> Kick
                  </a>
                )}
              </div>
            </div>

            {/* Description */}
            {video.description && (
              <div
                className="rounded-2xl p-5 mb-5 cursor-pointer transition-all duration-200"
                style={{background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)"}}
                onClick={() => setDescExpanded(!descExpanded)}
              >
                <p className={`text-sm text-yt-sub leading-relaxed whitespace-pre-wrap ${!descExpanded ? "line-clamp-2" : ""}`}>
                  {video.description}
                </p>
                <button className="flex items-center gap-1 mt-3 text-xs text-yt-text font-semibold">
                  {descExpanded ? <><ChevronUp size={12} /> Show less</> : <><ChevronDown size={12} /> Show more</>}
                </button>
              </div>
            )}

            {/* Tags */}
            {video.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {video.tags.map((t: string) => (
                  <Link
                    key={t}
                    href={`/search?q=${encodeURIComponent(t)}`}
                    className="text-xs px-3 py-1.5 rounded-full font-semibold transition-all duration-200"
                    style={{background: "rgba(83,252,24,0.08)", color: "#53FC18", border: "1px solid rgba(83,252,24,0.2)"}}
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            )}

            {/* Comments */}
            <div>
              <h3 className="font-bold text-lg text-yt-text mb-6 flex items-center gap-2">
                <MessageSquare size={18} style={{color: "#53FC18"}} />
                {comments?.length ?? 0} Comments
              </h3>

              {/* Input */}
              <div className="flex gap-3 mb-8">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-black text-sm text-black shrink-0"
                  style={{background: "linear-gradient(135deg, #53FC18, #2d8a0e)"}}
                >
                  {user?.imageUrl
                    ? <Image src={user.imageUrl} alt="" width={40} height={40} className="rounded-full object-cover w-10 h-10" />
                    : (user?.firstName?.[0] ?? user?.username?.[0] ?? "?")}
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && comment.trim() && commentMut.mutate()}
                    placeholder="Add a comment..."
                    className="w-full bg-transparent text-sm text-yt-text placeholder:text-yt-faint outline-none pb-2.5 transition-colors"
                    style={{borderBottom: "2px solid rgba(255,255,255,0.1)"}}
                    onFocus={e => (e.target.style.borderBottomColor = "#53FC18")}
                    onBlur={e => (e.target.style.borderBottomColor = "rgba(255,255,255,0.1)")}
                  />
                  {comment && (
                    <div className="flex justify-end gap-2 mt-3">
                      <button onClick={() => setComment("")} className="px-4 py-2 text-sm text-yt-sub hover:text-yt-text rounded-full transition-colors">
                        Cancel
                      </button>
                      <button
                        onClick={() => commentMut.mutate()}
                        disabled={!comment.trim() || commentMut.isPending}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-black rounded-full disabled:opacity-40 transition-all"
                        style={{background: "linear-gradient(135deg, #53FC18, #3dd10e)"}}
                      >
                        <Send size={12} /> Comment
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Comment list */}
              <div className="space-y-6">
                {comments?.map((c: any) => (
                  <div key={c.id} className="flex gap-3">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                      style={{background: "rgba(83,252,24,0.15)", color: "#53FC18", border: "1px solid rgba(83,252,24,0.2)"}}
                    >
                      {c.user?.avatar
                        ? <Image src={c.user.avatar} alt="" width={36} height={36} className="rounded-full object-cover" />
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
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="xl:w-[400px] shrink-0 space-y-4 xl:sticky xl:top-20 xl:self-start">

            {/* Affiliate */}
            {video.affiliate_url && (
              <div className="rounded-2xl overflow-hidden" style={{background: "linear-gradient(135deg, rgba(234,179,8,0.15), rgba(234,179,8,0.05))", border: "1px solid rgba(234,179,8,0.25)"}}>
                <div className="p-5">
                  <p className="text-[10px] text-yellow-400 font-black uppercase tracking-[0.15em] mb-1">Casino Partner</p>
                  <p className="text-base font-bold text-yt-text mb-4">Play at the casino in this video</p>
                  <button
                    onClick={handleAffiliate}
                    className="w-full py-3 font-black text-sm rounded-xl flex items-center justify-center gap-2 transition-all"
                    style={{background: "linear-gradient(135deg, #eab308, #ca8a04)", color: "#000"}}
                  >
                    <ExternalLink size={15} /> Play Now — 18+
                  </button>
                  <p className="text-[10px] text-yt-faint text-center mt-2.5">Gamble responsibly. T&Cs apply.</p>
                </div>
              </div>
            )}

            {/* Creator card */}
            <div
              className="rounded-2xl overflow-hidden"
              style={{background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)"}}
            >
              {/* Gradient banner */}
              <div className="h-16 w-full" style={{background: "linear-gradient(135deg, #0d2e04, #1a5c07, #0f0f0f)"}} />

              <div className="px-5 pb-5">
                {/* Avatar overlapping banner */}
                <div className="-mt-8 mb-3">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center font-black text-2xl text-black"
                    style={{background: "linear-gradient(135deg, #53FC18, #2d8a0e)", border: "3px solid #0f0f0f"}}
                  >
                    {video.creator?.avatar
                      ? <Image src={video.creator.avatar} alt="" width={64} height={64} className="rounded-full object-cover w-16 h-16" />
                      : initials}
                  </div>
                </div>

                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <Link href={`/creator/${video.creator?.username}`}>
                        <span className="font-black text-yt-text text-lg hover:text-yt-green transition-colors">
                          {video.creator?.display_name}
                        </span>
                      </Link>
                      {video.creator?.is_verified && <CheckCircle size={15} className="text-yt-green" />}
                    </div>
                    <p className="text-xs text-yt-sub">{(video.creator?.subscriber_count || 0).toLocaleString()} subscribers</p>
                  </div>
                </div>

                {video.creator?.bio && (
                  <p className="text-xs text-yt-sub leading-relaxed mb-4 line-clamp-2">{video.creator.bio}</p>
                )}

                <div className="flex gap-2">
                  <button
                    className="flex-1 py-2.5 text-sm font-bold text-black rounded-xl transition-all"
                    style={{background: "#f1f1f1"}}
                  >
                    Subscribe
                  </button>
                  {video.creator?.kick_url && (
                    <a
                      href={video.creator.kick_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 text-sm font-bold text-black rounded-xl flex items-center justify-center gap-1.5 transition-all"
                      style={{background: "linear-gradient(135deg, #53FC18, #3dd10e)", boxShadow: "0 4px 20px rgba(83,252,24,0.2)"}}
                    >
                      <ExternalLink size={13} /> Watch Live
                    </a>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
