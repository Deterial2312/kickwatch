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
  MessageSquare, Send, Eye, Bell, Flag, ChevronDown, ChevronUp
} from "lucide-react";
import { getVideo, likeVideo, getComments, postComment, trackAffiliate } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";

// Demo video data — used when the DB has no real content yet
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
    <div className="px-4 md:px-6 py-4 max-w-[1400px] mx-auto animate-pulse">
      <div className="aspect-video rounded-xl bg-kw-elevated mb-4" />
      <div className="h-6 bg-kw-elevated rounded w-2/3 mb-2" />
      <div className="h-4 bg-kw-elevated rounded w-1/3" />
    </div>
  );

  if (!video) return <div className="p-8 text-kw-muted text-center">Video not found.</div>;

  return (
    <div className="px-4 md:px-6 py-4 max-w-[1400px] mx-auto">
      <div className="flex flex-col xl:flex-row gap-6">
        {/* Left: player + info */}
        <div className="flex-1 min-w-0">
          {/* Player */}
          <div className="rounded-xl overflow-hidden bg-black aspect-video mb-4">
            <MuxPlayer
              playbackId={video.mux_playback_id}
              metadata={{ video_title: video.title }}
              style={{ width: "100%", height: "100%" }}
              accentColor="#53FC18"
            />
          </div>

          {/* Title */}
          <h1 className="text-lg md:text-xl font-bold text-kw-white mb-3 leading-snug">{video.title}</h1>

          {/* Action bar */}
          <div className="flex flex-wrap items-center gap-2 mb-4 pb-4 border-b border-kw-border">
            <span className="flex items-center gap-1.5 text-sm text-kw-muted">
              <Eye size={15} /> {(video.views || 0).toLocaleString()} views
            </span>
            <span className="text-kw-border">•</span>
            <span className="text-sm text-kw-muted">
              {formatDistanceToNow(new Date(video.created_at), { addSuffix: true })}
            </span>
            {video.category && (
              <>
                <span className="text-kw-border">•</span>
                <Link href={`/search?category=${video.category}`} className="text-sm text-kw-green font-medium hover:underline">
                  {video.category}
                </Link>
              </>
            )}
            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={() => !isDemo && likeMut.mutate()}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                  video.user_liked
                    ? "bg-kw-green/10 border-kw-green text-kw-green"
                    : "bg-kw-elevated border-kw-border text-kw-white hover:bg-kw-hover"
                }`}
              >
                <ThumbsUp size={15} className={video.user_liked ? "fill-kw-green" : ""} />
                {(video.likes || 0).toLocaleString()}
              </button>
              <button
                onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Link copied!"); }}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-kw-elevated border border-kw-border text-kw-white hover:bg-kw-hover transition-colors"
              >
                <Share2 size={15} /> Share
              </button>
              <button className="w-9 h-9 rounded-full bg-kw-elevated border border-kw-border flex items-center justify-center hover:bg-kw-hover transition-colors text-kw-muted">
                <Flag size={15} />
              </button>
            </div>
          </div>

          {/* Creator row */}
          <div className="flex items-start gap-3 mb-4 pb-4 border-b border-kw-border">
            <Link href={`/creator/${video.creator?.username}`}>
              {video.creator?.avatar ? (
                <Image src={video.creator.avatar} alt="" width={44} height={44} className="rounded-full w-11 h-11 object-cover" />
              ) : (
                <div className="w-11 h-11 rounded-full bg-kw-green flex items-center justify-center text-black font-black">
                  {video.creator?.display_name?.[0]}
                </div>
              )}
            </Link>
            <div className="flex-1 min-w-0">
              <Link href={`/creator/${video.creator?.username}`} className="flex items-center gap-1.5">
                <span className="font-semibold text-kw-white hover:text-kw-green transition-colors">
                  {video.creator?.display_name}
                </span>
                {video.creator?.is_verified && <CheckCircle size={14} className="text-kw-green" />}
              </Link>
              <p className="text-xs text-kw-muted">{(video.creator?.subscriber_count || 0).toLocaleString()} subscribers</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button className="flex items-center gap-1.5 px-4 py-2 bg-kw-white text-kw-bg text-sm font-bold rounded-full hover:bg-kw-white/80 transition-colors">
                <Bell size={13} /> Subscribe
              </button>
              {video.creator?.kick_url && (
                <a
                  href={video.creator.kick_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2 bg-kw-green text-black text-sm font-bold rounded-full hover:bg-kw-green/80 transition-colors"
                >
                  <ExternalLink size={13} /> Kick
                </a>
              )}
            </div>
          </div>

          {/* Description */}
          {video.description && (
            <div className="bg-kw-elevated rounded-xl p-4 mb-4 cursor-pointer" onClick={() => setDescExpanded(!descExpanded)}>
              <p className={`text-sm text-kw-muted whitespace-pre-wrap ${!descExpanded ? "line-clamp-2" : ""}`}>
                {video.description}
              </p>
              <button className="flex items-center gap-1 mt-2 text-xs text-kw-white font-medium">
                {descExpanded ? <><ChevronUp size={13} /> Show less</> : <><ChevronDown size={13} /> Show more</>}
              </button>
            </div>
          )}

          {/* Tags */}
          {video.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {video.tags.map((t: string) => (
                <Link
                  key={t}
                  href={`/search?q=${encodeURIComponent(t)}`}
                  className="text-xs px-2.5 py-1 rounded-full bg-kw-elevated text-kw-green hover:bg-kw-hover transition-colors border border-kw-border"
                >
                  #{t}
                </Link>
              ))}
            </div>
          )}

          {/* Comments */}
          <div>
            <h3 className="font-bold text-base mb-4 flex items-center gap-2">
              <MessageSquare size={16} className="text-kw-muted" />
              {comments?.length ?? 0} Comments
            </h3>
            <div className="flex gap-3 mb-6">
              {user?.imageUrl ? (
                <Image src={user.imageUrl} alt="" width={36} height={36} className="rounded-full w-9 h-9 shrink-0 object-cover" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-kw-green flex items-center justify-center text-black font-black text-sm shrink-0">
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
                  className="w-full bg-transparent border-b border-kw-border text-sm text-kw-white placeholder-kw-muted outline-none pb-2 focus:border-kw-white transition-colors"
                />
                {comment && (
                  <div className="flex justify-end gap-2 mt-2">
                    <button onClick={() => setComment("")} className="px-3 py-1.5 text-sm text-kw-muted hover:text-kw-white transition-colors">
                      Cancel
                    </button>
                    <button
                      onClick={() => commentMut.mutate()}
                      disabled={!comment.trim() || commentMut.isPending}
                      className="flex items-center gap-1.5 px-4 py-1.5 bg-kw-green text-black text-sm font-bold rounded-full disabled:opacity-40"
                    >
                      <Send size={12} /> Comment
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-5">
              {comments?.map((c: any) => (
                <div key={c.id} className="flex gap-3">
                  {c.user?.avatar ? (
                    <Image src={c.user.avatar} alt="" width={36} height={36} className="rounded-full w-9 h-9 shrink-0 object-cover" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-kw-elevated flex items-center justify-center text-sm font-bold shrink-0">
                      {c.user?.display_name?.[0]}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-semibold">{c.user?.display_name}</span>
                      <span className="text-xs text-kw-muted">{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</span>
                    </div>
                    <p className="text-sm text-kw-muted">{c.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="xl:w-80 shrink-0 space-y-4">
          {video.affiliate_url && (
            <div className="rounded-xl overflow-hidden border border-kw-gold/40 bg-gradient-to-br from-kw-gold/10 to-transparent">
              <div className="p-4">
                <p className="text-[10px] text-kw-gold font-bold uppercase tracking-widest mb-1">Casino Partner</p>
                <p className="text-sm font-semibold text-white mb-3">Play at the casino featured in this video</p>
                <button
                  onClick={handleAffiliate}
                  className="w-full py-2.5 bg-kw-gold text-black font-bold text-sm rounded-xl hover:bg-kw-gold/80 transition-colors flex items-center justify-center gap-2"
                >
                  <ExternalLink size={14} /> Play Now — 18+
                </button>
                <p className="text-[10px] text-kw-muted text-center mt-2">Gamble responsibly. T&Cs apply.</p>
              </div>
            </div>
          )}
          <div className="rounded-xl bg-kw-elevated border border-kw-border p-4">
            <Link href={`/creator/${video.creator?.username}`} className="flex items-center gap-3 mb-3">
              {video.creator?.avatar ? (
                <Image src={video.creator.avatar} alt="" width={48} height={48} className="rounded-full object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-kw-green flex items-center justify-center text-black font-black text-lg">
                  {video.creator?.display_name?.[0]}
                </div>
              )}
              <div>
                <div className="flex items-center gap-1">
                  <p className="font-bold text-kw-white">{video.creator?.display_name}</p>
                  {video.creator?.is_verified && <CheckCircle size={13} className="text-kw-green" />}
                </div>
                <p className="text-xs text-kw-muted">{(video.creator?.subscriber_count || 0).toLocaleString()} subs</p>
              </div>
            </Link>
            {video.creator?.bio && (
              <p className="text-xs text-kw-muted mb-3 line-clamp-2">{video.creator.bio}</p>
            )}
            <button className="w-full py-2 bg-kw-white text-kw-bg text-sm font-bold rounded-xl hover:bg-kw-white/80 transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
