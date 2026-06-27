"use client";
import { useQuery } from "@tanstack/react-query";
import { getVideos } from "@/lib/api";
import VideoCard from "@/components/ui/VideoCard";
import { History, Clock } from "lucide-react";
import Link from "next/link";

export default function HistoryPage() {
  // Until watch history is implemented server-side, show recently uploaded videos as a placeholder
  const { data, isLoading } = useQuery({
    queryKey: ["videos", "new"],
    queryFn: () => getVideos({ sort: "new" }),
  });

  const videos = data?.videos ?? [];

  return (
    <div className="px-4 md:px-6 py-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:"rgba(83,252,24,0.1)"}}>
          <History size={20} style={{color:"#53FC18"}} />
        </div>
        <div>
          <h1 className="text-xl font-black text-yt-text">Watch History</h1>
          <p className="text-sm text-yt-sub">Recently active on KickWatch</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
          {Array.from({length: 8}).map((_,i) => (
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
      ) : videos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
          {videos.map((v: any) => <VideoCard key={v.id} {...v} />)}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center" style={{background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)"}}>
            <Clock size={36} className="text-yt-faint" />
          </div>
          <div>
            <p className="text-lg font-bold text-yt-text mb-1">No history yet</p>
            <p className="text-sm text-yt-sub">Videos you watch will appear here.</p>
          </div>
          <Link href="/" className="px-6 py-2.5 rounded-full font-bold text-black text-sm transition-all hover:scale-105" style={{background:"linear-gradient(135deg,#53FC18,#3dd10e)"}}>
            Browse Videos
          </Link>
        </div>
      )}
    </div>
  );
}
