"use client";
import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import MuxPlayer from "@mux/mux-player-react";
import { getClips, trackAffiliate } from "@/lib/api";
import { Heart, Share2, ExternalLink, CheckCircle, ChevronUp, ChevronDown } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";

export default function ClipsPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const feedRef = useRef<HTMLDivElement>(null);

  const { data } = useQuery({
    queryKey: ["clips"],
    queryFn: () => getClips(),
  });

  const clips = data?.clips ?? [];

  function scrollTo(index: number) {
    const container = feedRef.current;
    if (!container) return;
    const items = container.querySelectorAll(".clip-item");
    items[index]?.scrollIntoView({ behavior: "smooth" });
    setActiveIndex(index);
  }

  return (
    <div className="-mx-4 -my-6 md:-mx-6">
      {/* Navigation arrows */}
      <div className="fixed right-4 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-2">
        <button
          onClick={() => scrollTo(Math.max(0, activeIndex - 1))}
          disabled={activeIndex === 0}
          className="p-2 rounded-full bg-brand-surface/80 backdrop-blur border border-brand-border text-white disabled:opacity-30 hover:bg-brand-green/20 transition-colors"
        >
          <ChevronUp size={20} />
        </button>
        <button
          onClick={() => scrollTo(Math.min(clips.length - 1, activeIndex + 1))}
          disabled={activeIndex >= clips.length - 1}
          className="p-2 rounded-full bg-brand-surface/80 backdrop-blur border border-brand-border text-white disabled:opacity-30 hover:bg-brand-green/20 transition-colors"
        >
          <ChevronDown size={20} />
        </button>
      </div>

      <div
        ref={feedRef}
        className="clips-feed"
        onScroll={(e) => {
          const el = e.currentTarget;
          const idx = Math.round(el.scrollTop / el.clientHeight);
          setActiveIndex(idx);
        }}
      >
        {clips.map((clip: any, i: number) => (
          <ClipItem
            key={clip.id}
            clip={clip}
            isActive={i === activeIndex}
          />
        ))}
        {clips.length === 0 && (
          <div className="clip-item flex items-center justify-center text-brand-muted">
            No clips yet. Be the first to upload!
          </div>
        )}
      </div>
    </div>
  );
}

function ClipItem({ clip, isActive }: { clip: any; isActive: boolean }) {
  const isVertical = clip.aspect_ratio === "9:16";

  async function handleAffiliateClick() {
    if (!clip.affiliate_url) return;
    await trackAffiliate(clip.id);
    window.open(clip.affiliate_url, "_blank", "noopener");
  }

  return (
    <div className="clip-item relative flex items-center justify-center bg-black">
      {/* Video */}
      <div className={`relative ${isVertical ? "h-full max-w-sm" : "w-full max-w-4xl aspect-video"}`}>
        <MuxPlayer
          playbackId={clip.mux_playback_id}
          autoPlay={isActive}
          loop
          muted={!isActive}
          style={{ width: "100%", height: "100%" }}
          accentColor="#53FC18"
        />
      </div>

      {/* Overlay: right action buttons */}
      <div className="absolute right-4 bottom-24 flex flex-col gap-4 items-center">
        <button className="flex flex-col items-center gap-1 text-white">
          <div className="p-3 rounded-full bg-white/10 backdrop-blur hover:bg-brand-green/20 transition-colors">
            <Heart size={22} />
          </div>
          <span className="text-xs font-medium">{clip.likes ?? 0}</span>
        </button>
        <button
          onClick={() => { navigator.clipboard.writeText(window.location.origin + "/clips#" + clip.id); toast.success("Link copied!"); }}
          className="flex flex-col items-center gap-1 text-white"
        >
          <div className="p-3 rounded-full bg-white/10 backdrop-blur hover:bg-brand-green/20 transition-colors">
            <Share2 size={22} />
          </div>
          <span className="text-xs font-medium">Share</span>
        </button>
        {clip.affiliate_url && (
          <button
            onClick={handleAffiliateClick}
            className="flex flex-col items-center gap-1 text-brand-gold"
          >
            <div className="p-3 rounded-full bg-brand-gold/20 backdrop-blur hover:bg-brand-gold/40 transition-colors">
              <ExternalLink size={22} />
            </div>
            <span className="text-xs font-medium">Play</span>
          </button>
        )}
      </div>

      {/* Overlay: bottom creator + title */}
      <div className="absolute bottom-0 left-0 right-12 p-4 bg-gradient-to-t from-black/80 to-transparent">
        <Link href={`/creator/${clip.creator?.username}`} className="flex items-center gap-2 mb-2">
          {clip.creator?.avatar && (
            <Image src={clip.creator.avatar} alt="" width={32} height={32} className="rounded-full border-2 border-brand-green" />
          )}
          <span className="font-semibold text-white">{clip.creator?.display_name}</span>
          {clip.creator?.is_verified && <CheckCircle size={14} className="text-brand-green" />}
        </Link>
        <p className="text-sm text-white/90 line-clamp-2">{clip.title}</p>
        {clip.category && (
          <span className="inline-block mt-1 text-xs text-brand-green border border-brand-green/30 px-2 py-0.5 rounded-full">
            #{clip.category}
          </span>
        )}
      </div>
    </div>
  );
}

