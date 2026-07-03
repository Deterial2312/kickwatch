"use client";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { search } from "@/lib/api";
import VideoCard from "@/components/ui/VideoCard";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle, SearchIcon, Users } from "lucide-react";
import { Suspense } from "react";

function Results() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";

  const { data, isLoading } = useQuery({
    queryKey: ["search", q, category],
    queryFn: () => search(q, category),
    enabled: !!(q || category),
  });

  if (!q && !category) return (
    <div className="flex flex-col items-center justify-center py-32 text-yt-sub gap-4">
      <SearchIcon size={56} className="opacity-20" />
      <p className="text-lg font-semibold text-yt-text">Search KickWatch</p>
      <p className="text-sm">Find videos, creators, and games</p>
    </div>
  );

  if (isLoading) return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="animate-pulse space-y-2">
          <div className="aspect-video rounded-xl bg-yt-surface" />
          <div className="flex gap-2">
            <div className="w-9 h-9 rounded-full bg-yt-surface shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-yt-surface rounded w-full" />
              <div className="h-3 bg-yt-surface rounded w-2/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-8">
      {data?.creators?.length > 0 && (
        <div>
          <h2 className="text-base font-bold mb-4 flex items-center gap-2">
            <Users size={16} className="text-yt-green" /> Channels
          </h2>
          <div className="flex flex-col gap-3">
            {data.creators.map((c: any) => (
              <Link key={c.id} href={`/creator/${c.username}`}
                className="flex items-center gap-4 p-4 rounded-xl bg-yt-surface border border-yt-border hover:border-yt-green/40 transition-colors">
                {c.avatar ? (
                  <Image src={c.avatar} alt="" width={64} height={64} className="rounded-full object-cover w-16 h-16" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-yt-green flex items-center justify-center text-black font-black text-2xl">{c.display_name?.[0]}</div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <p className="font-bold text-yt-text truncate">{c.display_name}</p>
                    {c.is_verified && <CheckCircle size={14} className="text-yt-green shrink-0" />}
                  </div>
                  <p className="text-sm text-yt-sub truncate">@{c.username}</p>
                  <p className="text-xs text-yt-sub mt-0.5 truncate">{(c.subscriber_count || 0).toLocaleString()} subscribers</p>
                </div>
                <button className="ml-auto px-4 py-1.5 bg-yt-text text-yt-bg text-sm font-bold rounded-full hover:bg-yt-text/80 transition-colors shrink-0">
                  Subscribe
                </button>
              </Link>
            ))}
          </div>
        </div>
      )}

      {data?.videos?.length > 0 && (
        <div>
          <h2 className="text-base font-bold mb-4">
            Videos {q && <span className="text-yt-sub font-normal text-sm">for &quot;{q}&quot;</span>}
            {category && <span className="text-yt-green text-sm font-normal ml-1">· {category}</span>}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {data.videos.map((v: any) => <VideoCard key={v.id} {...v} />)}
          </div>
        </div>
      )}

      {!data?.creators?.length && !data?.videos?.length && (
        <div className="text-center py-20 text-yt-sub">
          <div className="text-5xl mb-3">🔍</div>
          <p className="text-lg font-semibold text-yt-text mb-1">No results found</p>
          {q && <p className="text-sm">for &quot;{q}&quot;</p>}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <div className="px-4 md:px-6 py-4 max-w-[1400px] mx-auto">
      <Suspense fallback={<div className="text-yt-sub py-8 text-center">Loading...</div>}>
        <Results />
      </Suspense>
    </div>
  );
}
