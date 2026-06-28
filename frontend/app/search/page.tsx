"use client";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { search, getVideos, subscribeToChannel } from "@/lib/api";
import VideoCard from "@/components/ui/VideoCard";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle, Search as SearchIcon, Users, Flame, Star, Zap, Bell } from "lucide-react";
import { Suspense } from "react";
import toast from "react-hot-toast";

const CATEGORIES = [
  "Slots","Sports Betting","Poker","Crash Games","Blackjack",
  "Roulette","Live Casino","Baccarat","Big Wins","High Rollers",
];

function CreatorCard({ c }: { c: any }) {
  const qc = useQueryClient();
  const subscribeMut = useMutation({
    mutationFn: () => subscribeToChannel(c.id),
    onSuccess: (data) => {
      toast.success(data?.subscribed ? "Subscribed!" : "Unsubscribed");
      qc.invalidateQueries({ queryKey: ["search"] });
    },
    onError: () => toast.error("Sign in to subscribe"),
  });

  return (
    <Link key={c.id} href={`/creator/${c.username}`}
      className="flex items-center gap-4 p-4 rounded-xl transition-all hover:border-yt-green/30"
      style={{background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)"}}>
      {c.avatar ? (
        <Image src={c.avatar} alt={`${c.display_name} avatar`} width={56} height={56} className="rounded-full object-cover w-14 h-14" />
      ) : (
        <div className="w-14 h-14 rounded-full flex items-center justify-center font-black text-xl text-black" style={{background:"linear-gradient(135deg,#53FC18,#2d8a0e)"}}>
          {c.display_name?.[0]}
        </div>
      )}
      <div className="flex-1">
        <div className="flex items-center gap-1.5 mb-0.5">
          <p className="font-bold text-yt-text">{c.display_name}</p>
          {c.is_verified && <CheckCircle size={13} className="text-yt-green" />}
        </div>
        <p className="text-sm text-yt-sub">@{c.username} · {(c.subscriber_count || 0).toLocaleString()} subscribers</p>
      </div>
      <button
        onClick={(e) => { e.preventDefault(); subscribeMut.mutate(); }}
        disabled={subscribeMut.isPending}
        className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold text-black shrink-0 transition-all hover:opacity-90 disabled:opacity-50"
        style={{background:"#f1f1f1"}}
      >
        <Bell size={12} /> Subscribe
      </button>
    </Link>
  );
}

function Results() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const sort = params.get("sort") ?? "";

  // If no query but we have category or sort, show browse results
  const isBrowsing = !q && (!!category || !!sort);

  const searchQuery = useQuery({
    queryKey: ["search", q, category],
    queryFn: () => search(q, category),
    enabled: !!q,
  });

  const browseQuery = useQuery({
    queryKey: ["videos", category, sort],
    queryFn: () => getVideos({ category, sort: sort || "trending" }),
    enabled: isBrowsing,
  });

  // Empty state — no params at all
  if (!q && !category && !sort) {
    return (
      <div>
        {/* Popular categories */}
        <div className="mb-8">
          <h2 className="text-base font-bold text-yt-text mb-4 flex items-center gap-2">
            <Flame size={16} style={{color:"#53FC18"}} /> Browse by Category
          </h2>
          <div className="flex flex-wrap gap-3">
            {CATEGORIES.map(cat => (
              <Link
                key={cat}
                href={`/search?category=${encodeURIComponent(cat)}`}
                className="px-4 py-2 rounded-full text-sm font-semibold transition-all hover:scale-105"
                style={{background:"rgba(83,252,24,0.08)", color:"#53FC18", border:"1px solid rgba(83,252,24,0.2)"}}
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-20 text-yt-sub gap-4">
          <SearchIcon size={48} className="opacity-20" />
          <p className="text-base font-semibold text-yt-text">Search KickWatch</p>
          <p className="text-sm">Find videos, creators, and games</p>
        </div>
      </div>
    );
  }

  const isLoading = q ? searchQuery.isLoading : browseQuery.isLoading;
  const data = q ? searchQuery.data : browseQuery.data;
  const videos = q ? (data?.videos ?? []) : (data?.videos ?? []);
  const creators = q ? (data?.creators ?? []) : [];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 mt-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="animate-pulse space-y-3">
            <div className="aspect-video rounded-xl bg-yt-surface" />
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-full bg-yt-surface shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 bg-yt-surface rounded w-full" />
                <div className="h-3 bg-yt-surface rounded w-2/3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page title */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-black text-yt-text flex items-center gap-2">
          {sort === "trending" && <><Flame size={18} style={{color:"#53FC18"}} /> Trending</>}
          {sort === "top" && <><Star size={18} style={{color:"#53FC18"}} /> Top Videos</>}
          {sort === "new" && <><Zap size={18} style={{color:"#53FC18"}} /> Latest Uploads</>}
          {category && !sort && <>{category}</>}
          {q && <>Results for &quot;{q}&quot;</>}
        </h1>
        {videos.length > 0 && (
          <span className="text-sm text-yt-sub">{videos.length} videos</span>
        )}
      </div>

      {/* Creators */}
      {creators.length > 0 && (
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-yt-sub mb-3 flex items-center gap-2">
            <Users size={14} /> Channels
          </h2>
          <div className="flex flex-col gap-2">
            {creators.map((c: any) => <CreatorCard key={c.id} c={c} />)}
          </div>
        </div>
      )}

      {/* Videos */}
      {videos.length > 0 && (
        <div>
          {creators.length > 0 && (
            <h2 className="text-sm font-bold uppercase tracking-wider text-yt-sub mb-3">Videos</h2>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
            {videos.map((v: any) => <VideoCard key={v.id} {...v} />)}
          </div>
        </div>
      )}

      {creators.length === 0 && videos.length === 0 && (
        <div className="text-center py-24">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-lg font-bold text-yt-text mb-1">No results found</p>
          {q && <p className="text-sm text-yt-sub">for &quot;{q}&quot;</p>}
          <Link href="/" className="inline-block mt-6 px-6 py-2.5 rounded-full font-bold text-black text-sm" style={{background:"linear-gradient(135deg,#53FC18,#3dd10e)"}}>
            Back to Home
          </Link>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <div className="px-4 md:px-6 py-6 max-w-[1600px] mx-auto">
      <Suspense fallback={
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
          {Array.from({length:8}).map((_,i) => (
            <div key={i} className="animate-pulse space-y-3">
              <div className="aspect-video rounded-xl bg-yt-surface" />
              <div className="h-3.5 bg-yt-surface rounded w-3/4" />
            </div>
          ))}
        </div>
      }>
        <Results />
      </Suspense>
    </div>
  );
}
