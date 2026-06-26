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
      description:
        "Premium gambling content. Sign up to KickWatch to upload your own streams, clips, and highlights.",
      category: ["Slots","Sports Betting","Poker","Crash Games","Blackjack","Roulette","Slots","Sports Betting","Baccarat","Slots","Sports Betting","Slots"][i],
      tags: ["slots", "casino", "gambling"],
      mux_playback_id: i % 2 === 0
        ? "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW"
        : "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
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
    <div className="max-w-[1400px] mx-auto px-4 py-4 animate-pulse">
      <div className="aspect-video rounded-xl bg-yt-surface mb-4" />
      <div className="h-6 bg-yt-surface rounded w-2/3 mb-3" />
      <div className="h-4 bg-yt-surface rounded w-1/3" />
    </div>
  );

  if (!video) return (
    <div className="flex items-center justify-center min-h-[60vh] text-yt-sub">
      Video not found.
    </div>
  );

  return (
    <div className="bg-yt-bg min-h-screen">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-4">
        <div className="flex flex-col xl:flex-row gap-6">

          {/* ── Left column ── */}
          <div className="flex-1 min-w-0">

            {/* Player */}
            <div className="w-full aspect-video rounded-xl overflow-hidden bg-black mb-4 shadow-[0_0_40px_rgba(83,252,24,0.08)]">
              <MuxPlayer
                playbackId={video.mux_playback_id}
                metadata={{ video_title: video.title }}
                style={{ width: "100%", height: "100%" }}
                accentColor="#53FC18"
              />
            </div>

            {/* Title */}
            <h1 className="text-xl font-bold text-yt-text leading-snug mb-3">
              {video.title}
            </h1>

            {/* Meta + actions row */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-yt-border">
              {/* Meta */}
              <div className="flex items-center gap-2 text-sm text-yt-sub flex-wrap">
                <span className="flex items-center gap-1.5">
                  <Eye size={14} />
                  {(video.views || 0).toLocaleString()} views
                </span>
                <span className="text-yt-border">·</span>
                <span>{formatDistanceToNow(new Date(video.created_at), { addSuffix: true })}</span>
                {video.category && (
                  <>
                    <span className="text-yt-border">·</span>
                    <Link
                      href={`/search?category=${video.category}`}
                      className="text-yt-green font-medium hover:underline"
                    >
                      {video.category}
                    </Link>
                  </>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => !isDemo && likeMut.mutate()}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    video.user_liked
                      ? "bg-yt-green/15 border border-yt-green text-yt-green"
                      : "bg-yt-surface border border-yt-border text-yt-text hover:bg-yt-hover"
                  }`}
                >
                  <ThumbsUp size={15} className={video.user_liked ? "fill-yt-green text-yt-green" : ""} />
                  {(video.likes || 0).toLocaleString()}
                </button>
                <button
                  onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Link copied!"); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-yt-surface border border-yt-border text-yt-text hover:bg-yt-hover transition-colors"
                >
                  <Share2 size={15} /> Share
                </button>
                <button className="w-9 h-9 rounded-full bg-yt-surface border border-yt-border flex items-center justify-center hover:bg-yt-hover transition-colors text-yt-sub">
                  <Flag size={15} />
                </button>
              </div>
            </div>

            {/* Creator row */}
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-yt-border">
              <Link href={`/creator/${video.creator?.username}`} className="shrink-0">
                {video.creator?.avatar ? (
                  <Image src={video.creator.avatar} alt="" width={44} height={44} className="rounded-full w-11 h-11 object-cover" />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-yt-green flex items-center justify-center text-black font-black text-lg">
                    {video.creator?.display_name?.[0]}
                  </div>
                )}
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/creator/${video.creator?.username}`} className="flex items-center gap-1.5 w-fit">
                  <span className="font-semibold text-yt-text hover:text-yt-green transition-colors truncate">
                    {video.creator?.display_name}
                  </span>
                  {video.creator?.is_verified && <CheckCircle size={14} className="text-yt-green shrink-0" />}
                </Link>
                <p className="text-xs text-yt-sub">{(video.creator?.subscriber_count || 0).toLocaleString()} subscribers</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button className="flex items-center gap-1.5 px-4 py-2 bg-yt-text text-yt-bg text-sm font-bold rounded-full hover:bg-yt-text/80 transition-colors">
                  <Bell size={13} /> Subscribe
                </button>
                {video.creator?.kick_url && (
                  <a
                    href={video.creator.kick_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2 bg-yt-green text-black text-sm font-bold rounded-full hover:bg-yt-green/80 transition-colors"
                  >
                    <ExternalLink size={13} /> Kick
                  </a>
                )}
              </div>
            </div>

            {/* Description */}
            {video.description && (
              <div
                className="bg-yt-surface rounded-xl p-4 mb-4 cursor-pointer hover:bg-yt-hover transition-colors"
                onClick={() => setDescExpanded(!descExpanded)}
              >
                <p className={`text-sm text-yt-sub whitespace-pre-wrap ${!descExpanded ? "line-clamp-2" : ""}`}>
                  {video.description}
                </p>
                <button className="flex items-center gap-1 mt-2 text-xs text-yt-text font-semibold">
                  {descExpanded ? <><ChevronUp size={13} /> Show less</> : <><ChevronDown size={13} /> Show more</>}
                </button>
              </div>
            )}

            {/* Tags */}
            {video.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-6">
                {video.tags.map((t: string) => (
                  <Link
                    key={t}
                    href={`/search?q=${encodeURIComponent(t)}`}
                    className="text-xs px-3 py-1 rounded-full bg-yt-surface text-yt-green border border-yt-border hover:bg-yt-hover transition-colors font-medium"
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            )}

            {/* Comments */}
            <div>
              <h3 className="font-bold text-base text-yt-text mb-5 flex items-center gap-2">
                <MessageSquare size={16} className="text-yt-sub" />
                {comments?.length ?? 0} Comments
              </h3>

              {/* Comment input */}
              <div className="flex gap-3 mb-7">
                {user?.imageUrl ? (
                  <Image src={user.imageUrl} alt="" width={36} height={36} className="rounded-full w-9 h-9 shrink-0 object-cover" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-yt-green flex items-center justify-center text-black font-black text-sm shrink-0">
                    {user?.firstName?.[0] ?? user?.username?.[0] ?? "?"}
                  </div>
                )}
                <div className="flex-1">
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && comment.trim() && commentMut.mutate()}
                    placeholder="Add a comment..."
                    className="w-full bg-transparent border-b-2 border-yt-border text-sm text-yt-text placeholder:text-yt-faint outline-none pb-2 focus:border-yt-green transition-colors"
                  />
                  {comment && (
                    <div className="flex justify-end gap-2 mt-3">
                      <button
                        onClick={() => setComment("")}
                        className="px-4 py-2 text-sm text-yt-sub hover:text-yt-text rounded-full hover:bg-yt-hover transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => commentMut.mutate()}
                        disabled={!comment.trim() || commentMut.isPending}
                        className="flex items-center gap-1.5 px-4 py-2 bg-yt-green text-black text-sm font-bold rounded-full disabled:opacity-40 hover:bg-yt-green/80 transition-colors"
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
                    {c.user?.avatar ? (
                      <Image src={c.user.avatar} alt="" width={36} height={36} className="rounded-full w-9 h-9 shrink-0 object-cover" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-yt-surface border border-yt-border flex items-center justify-center text-sm font-bold shrink-0 text-yt-green">
                        {c.user?.display_name?.[0]}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-yt-text">{c.user?.display_name}</span>
                        <span className="text-xs text-yt-faint">{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</span>
                      </div>
                      <p className="text-sm text-yt-sub leading-relaxed">{c.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right sidebar ── */}
          <div className="xl:w-96 shrink-0 space-y-4">

            {/* Affiliate card */}
            {video.affiliate_url && (
              <div className="rounded-xl overflow-hidden border border-yellow-500/30 bg-gradient-to-br from-yellow-500/10 via-yt-surface to-yt-surface">
                <div className="p-4">
                  <p className="text-[10px] text-yellow-400 font-bold uppercase tracking-widest mb-1">Casino Partner</p>
                  <p className="text-sm font-semibold text-yt-text mb-3">Play at the casino featured in this video</p>
                  <button
                    onClick={handleAffiliate}
                    className="w-full py-2.5 bg-yellow-400 text-black font-bold text-sm rounded-xl hover:bg-yellow-300 transition-colors flex items-center justify-center gap-2"
                  >
                    <ExternalLink size={14} /> Play Now — 18+
                  </button>
                  <p className="text-[10px] text-yt-faint text-center mt-2">Gamble responsibly. T&Cs apply.</p>
                </div>
              </div>
            )}

            {/* Creator card */}
            <div className="rounded-xl bg-yt-surface border border-yt-border overflow-hidden">
              {/* Green accent header */}
              <div className="h-1 bg-yt-green" />
              <div className="p-4">
                <Link href={`/creator/${video.creator?.username}`} className="flex items-center gap-3 mb-4">
                  {video.creator?.avatar ? (
                    <Image src={video.creator.avatar} alt="" width={52} height={52} className="rounded-full object-cover" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-yt-green flex items-center justify-center text-black font-black text-2xl shrink-0">
                      {video.creator?.display_name?.[0]}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <p className="font-bold text-yt-text truncate">{video.creator?.display_name}</p>
                      {video.creator?.is_verified && <CheckCircle size={13} className="text-yt-green shrink-0" />}
                    </div>
                    <p className="text-xs text-yt-sub">{(video.creator?.subscriber_count || 0).toLocaleString()} subscribers</p>
                  </div>
                </Link>
                {video.creator?.bio && (
                  <p className="text-xs text-yt-sub mb-4 line-clamp-2 leading-relaxed">{video.creator.bio}</p>
                )}
                <div className="flex gap-2">
                  <button className="flex-1 py-2 bg-yt-text text-yt-bg text-sm font-bold rounded-full hover:bg-yt-text/80 transition-colors">
                    Subscribe
                  </button>
                  {video.creator?.kick_url && (
                    <a
                      href={video.creator.kick_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 bg-yt-green text-black text-sm font-bold rounded-full hover:bg-yt-green/80 transition-colors flex items-center justify-center gap-1.5"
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
