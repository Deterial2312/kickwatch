"use client";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle, Play } from "lucide-react";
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
  return h
    ? `${h}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`
    : `${m}:${String(sec).padStart(2,"0")}`;
}

function fmtViews(n: number) {
  if (n >= 1_000_000) return `${(n/1_000_000).toFixed(1)}M views`;
  if (n >= 1_000) return `${(n/1_000).toFixed(0)}K views`;
  return `${n} views`;
}

const GRADIENTS = [
  "from-purple-950 to-purple-900",
  "from-emerald-950 to-emerald-900",
  "from-blue-950 to-blue-900",
  "from-red-950 to-red-900",
  "from-amber-950 to-amber-900",
];

export default function VideoCard({ id, title, thumbnail, mux_playback_id, views: v, duration, creator, created_at, is_promoted }: Props) {
  const src = thumbnail || (mux_playback_id ? `https://image.mux.com/${mux_playback_id}/thumbnail.jpg?width=640&height=360&fit_mode=smartcrop` : null);
  const gradient = GRADIENTS[id.charCodeAt(0) % GRADIENTS.length];
  const initial = creator.display_name?.[0]?.toUpperCase() ?? "?";

  return (
    <div className="flex flex-col gap-3 group">
      {/* Thumbnail */}
      <Link href={`/video/${id}`} className="relative block aspect-video rounded-xl overflow-hidden bg-yt-surface">
        {src ? (
          <Image
            src={src}
            alt={title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            sizes="(max-width:640px) 100vw,(max-width:1024px) 50vw,25vw"
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center text-4xl`}>
            🎰
          </div>
        )}

        {/* Hover play overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{background:"rgba(0,0,0,0.35)"}}>
          <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{background:"rgba(83,252,24,0.9)", boxShadow:"0 4px 20px rgba(83,252,24,0.5)"}}>
            <Play size={22} fill="black" className="text-black ml-0.5" />
          </div>
        </div>

        {/* Duration badge */}
        {duration > 0 && (
          <span className="absolute bottom-1.5 right-1.5 bg-black/90 text-white text-[11px] font-bold px-1.5 py-0.5 rounded">
            {dur(duration)}
          </span>
        )}

        {/* Promoted badge */}
        {is_promoted && (
          <span className="absolute top-2 left-2 text-black text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wide" style={{background:"#53FC18"}}>
            Sponsored
          </span>
        )}

        {/* Category badge */}
        {/* Removed to keep card clean */}
      </Link>

      {/* Meta row */}
      <div className="flex gap-3">
        {/* Avatar */}
        <Link href={`/creator/${creator.username}`} className="shrink-0 mt-0.5">
          {creator.avatar ? (
            <Image
              src={creator.avatar}
              alt={creator.display_name}
              width={36}
              height={36}
              className="rounded-full w-9 h-9 object-cover"
            />
          ) : (
            <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-black" style={{background:"linear-gradient(135deg,#53FC18,#2d8a0e)"}}>
              {initial}
            </div>
          )}
        </Link>

        <div className="flex-1 min-w-0">
          <Link href={`/video/${id}`}>
            <h3 className="text-[14px] font-semibold text-yt-text leading-snug line-clamp-2 group-hover:text-yt-green transition-colors">
              {title}
            </h3>
          </Link>
          <Link href={`/creator/${creator.username}`} className="flex items-center gap-1 mt-1">
            <span className="text-[13px] text-yt-sub hover:text-yt-text transition-colors truncate">{creator.display_name}</span>
            {creator.is_verified && <CheckCircle size={12} className="text-yt-green shrink-0" />}
          </Link>
          <p className="text-[13px] text-yt-sub mt-0.5">
            {fmtViews(v)} · {formatDistanceToNow(new Date(created_at), { addSuffix: true })}
          </p>
        </div>
      </div>
    </div>
  );
}
