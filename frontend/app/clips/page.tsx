"use client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";
import MuxPlayer from "@mux/mux-player-react";
import { getClips, trackAffiliate, likeClip } from "@/lib/api";
import { Heart, Share2, ExternalLink, CheckCircle, ChevronUp, ChevronDown } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";

export default function ClipsPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const feedRef = useRef<HTMLDivElement>(null);

  const { data } = useQuery({ queryKey: ["clips"], queryFn: () => getClips() });
  const clips = data?.clips ?? [];

  function scrollTo(index: number) {
    const container = feedRef.current;
    if (!container) return;
    container.querySelectorAll(".clip-item")[index]?.scrollIntoView({ behavior: "smooth" });
    setActiveIndex(index);
  }

  return (
    <div className="-mx-4 -my-6 md:-mx-6">
      <div className="fixed right-4 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-2">
        <button onClick={() => scrollTo(Math.max(0, activeIndex - 1))} disabled={activeIndex === 0}
          aria-label="Previous clip"
          className="p-2 rounded-full text-white disabled:opacity-30 transition-all"
          style={{background:"rgba(255,255,255,0.1)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.15)"}}>
          <ChevronUp size={20} aria-hidden="true" />
        </button>
        <button onClick={() => scrollTo(Math.min(clips.length - 1, activeIndex + 1))} disabled={activeIndex >= clips.length - 1}
          aria-label="Next clip"
          className="p-2 rounded-full text-white disabled:opacity-30 transition-all"
          style={{background:"rgba(255,255,255,0.1)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.15)"}}>
          <ChevronDown size={20} aria-hidden="true" />
        </button>
      </div>
      <div ref={feedRef} className="clips-feed"
        onScroll={(e) => setActiveIndex(Math.round(e.currentTarget.scrollTop / e.currentTarget.clientHeight))}>
        {clips.map((clip: any, i: number) => (
          <ClipItem key={clip.id} clip={clip} isActive={i === activeIndex} />
        ))}
        {clips.length === 0 && (
          <div className="clip-item flex flex-col items-center justify-center text-yt-sub gap-4">
            <span className="text-6xl">🎰</span>
            <p className="text-lg font-semibold text-yt-text">No clips yet</p>
            <Link href="/upload" className="px-5 py-2.5 text-sm font-bold text-black rounded-full"
              style={{background:"linear-gradient(135deg,#53FC18,#3dd10e)"}}>
              Upload the first clip
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function ClipItem({ clip, isActive }: { clip: any; isActive: boolean }) {
  const isVertical = clip.aspect_ratio === "9:16";
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(clip.likes ?? 0);

  const likeMut = useMutation({
    mutationFn: () => likeClip(clip.id),
    onSuccess: (data) => {
      setLiked(data.liked);
      setLikeCount(data.likes);
    },
  });

  async function handleAffiliateClick() {
    if (!clip.affiliate_url) return;
    await trackAffiliate(clip.id);
    window.open(clip.affiliate_url, "_blank", "noopener");
  }
  return (
    <div className="clip-item relative flex items-center justify-center bg-black">
      <div className={`relative ${isVertical ? "h-full max-w-sm" : "w-full max-w-4xl aspect-video"}`}>
        <MuxPlayer playbackId={clip.mux_playback_id} autoPlay={isActive} loop muted={!isActive}
          style={{width:"100%",height:"100%"}} accentColor="#53FC18" />
      </div>
      <div className="absolute right-4 bottom-28 flex flex-col gap-4 items-center">
        <button
          onClick={() => likeMut.mutate()}
          aria-label={liked ? "Unlike clip" : "Like clip"}
          aria-pressed={liked}
          className="flex flex-col items-center gap-1.5"
          style={{color: liked ? "#53FC18" : "white"}}
        >
          <div className="p-3 rounded-full" style={{background: liked ? "rgba(83,252,24,0.2)" : "rgba(255,255,255,0.12)",backdropFilter:"blur(8px)"}}>
            <Heart size={22} fill={liked ? "currentColor" : "none"} aria-hidden="true" />
          </div>
          <span className="text-xs font-semibold" aria-hidden="true">{likeCount.toLocaleString()}</span>
        </button>
        <button onClick={() => { navigator.clipboard.writeText(window.location.origin + "/clips#" + clip.id); toast.success("Link copied!"); }}
          aria-label="Share clip"
          className="flex flex-col items-center gap-1.5 text-white">
          <div className="p-3 rounded-full" style={{background:"rgba(255,255,255,0.12)",backdropFilter:"blur(8px)"}}>
            <Share2 size={22} aria-hidden="true" />
          </div>
          <span className="text-xs font-semibold" aria-hidden="true">Share</span>
        </button>
        {clip.affiliate_url && (
          <button onClick={handleAffiliateClick} aria-label="Play at casino partner" className="flex flex-col items-center gap-1.5" style={{color:"#eab308"}}>
            <div className="p-3 rounded-full" style={{background:"rgba(234,179,8,0.2)",backdropFilter:"blur(8px)"}}>
              <ExternalLink size={22} aria-hidden="true" />
            </div>
            <span className="text-xs font-semibold" aria-hidden="true">Play</span>
          </button>
        )}
      </div>
      <div className="absolute bottom-0 left-0 right-14 p-5"
        style={{background:"linear-gradient(to top,rgba(0,0,0,0.85) 0%,transparent 100%)"}}>
        <Link href={`/creator/${clip.creator?.username}`} className="flex items-center gap-2.5 mb-2">
          {clip.creator?.avatar ? (
            <Image src={clip.creator.avatar} alt={`${clip.creator.display_name} avatar`} width={36} height={36} className="rounded-full object-cover"
              style={{border:"2px solid #53FC18"}} />
          ) : (
            <div className="w-9 h-9 rounded-full flex items-center justify-center font-black text-black text-sm"
              style={{background:"linear-gradient(135deg,#53FC18,#2d8a0e)"}}>
              {clip.creator?.display_name?.[0]}
            </div>
          )}
          <span className="font-bold text-white text-sm">{clip.creator?.display_name}</span>
          {clip.creator?.is_verified && <CheckCircle size={14} style={{color:"#53FC18"}} />}
        </Link>
        <p className="text-sm text-white/90 font-medium line-clamp-2">{clip.title}</p>
        {clip.category && (
          <span className="inline-block mt-2 text-xs font-bold px-3 py-1 rounded-full"
            style={{color:"#53FC18",border:"1px solid rgba(83,252,24,0.35)",background:"rgba(83,252,24,0.1)"}}>
            #{clip.category}
          </span>
        )}
      </div>
    </div>
  );
}
