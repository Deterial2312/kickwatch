"use client";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Props {
  id: string;
  title: string;
  thumbnail?: string;
  mux_playback_id?: string;
  views: number;
  duration: number;
  category?: string;
  creator: {
    username: string;
    display_name: string;
    avatar?: string;
    is_verified: boolean;
  };
  created_at: string;
  is_promoted?: boolean;
}

function dur(s: number) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h ? `${h}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}` : `${m}:${String(sec).padStart(2,"0")}`;
}

function views(n: number) {
  if (n >= 1_000_000) return `${(n/1_000_000).toFixed(1)}M views`;
  if (n >= 1_000) return `${(n/1_000).toFixed(1)}K views`;
  return `${n} views`;
}

const BG = ["from-purple-950","from-emerald-950","from-blue-950","from-red-950","from-amber-950"];

export default function VideoCard({ id, title, thumbnail, mux_playback_id, views: v, duration, creator, created_at, is_promoted }: Props) {
  const src = thumbnail || (mux_playback_id ? `https://image.mux.com/${mux_playback_id}/thumbnail.jpg?width=640` : null);
  const bg = BG[id.charCodeAt(0) % BG.length];

  return (
    <div className="flex flex-col gap-3 group">
      {/* Thumbnail */}
      <Link href={`/video/${id}`} className="relative block aspect-video rounded-xl overflow-hidden bg-yt-surface">
        {src ? (
          <Image
            src={src}
            alt={title}
            fill
            className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
            sizes="(max-width:640px) 100vw,(max-width:1024px) 50vw,25vw"
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${bg} to-yt-surface flex items-center justify-center text-5xl opacity-60`}>
            🎰
          </div>
        )}
        {/* Duration */}
        {duration > 0 && (
          <span className="absolute bottom-1.5 right-1.5 bg-black/90 text-white text-[11px] font-medium px-1.5 py-0.5 rounded">
            {dur(duration)}
          </span>
        )}
        {/* Promoted */}
        {is_promoted && (
          <span className="absolute top-2 left-2 bg-yt-green text-black text-[10px] font-black px-1.5 py-0.5 rounded uppercase tracking-wide">
            Ad
          </span>
        )}
      </Link>

      {/* Meta row — exact YouTube layout */}
      <div className="flex gap-3">
        {/* Channel avatar */}
        <Link href={`/creator/${creator.username}`} className="shrink-0">
          {creator.avatar ? (
            <Image src={creator.avatar} alt="" width={36} height={36} className="rounded-full w-9 h-9 object-cover" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-yt-green flex items-center justify-center text-[#0f0f0f] font-bold text-sm">
              {creator.display_name[0].toUpperCase()}
            </div>
          )}
        </Link>

        <div className="flex-1 min-w-0">
          {/* Title */}
          <Link href={`/video/${id}`}>
            <h3 className="text-[14px] font-semibold text-yt-text leading-[1.3] line-clamp-2 group-hover:text-yt-green transition-colors">
              {title}
            </h3>
          </Link>
          {/* Channel name */}
          <Link href={`/creator/${creator.username}`} className="flex items-center gap-1 mt-1">
            <span className="text-[13px] text-yt-sub hover:text-yt-text transition-colors">{creator.display_name}</span>
            {creator.is_verified && <CheckCircle size={12} className="text-yt-sub shrink-0" />}
          </Link>
          {/* Views · time */}
          <p className="text-[13px] text-yt-sub mt-0.5">
            {views(v)} · {formatDistanceToNow(new Date(created_at), { addSuffix: true })}
          </p>
        </div>
      </div>
    </div>
  );
}
