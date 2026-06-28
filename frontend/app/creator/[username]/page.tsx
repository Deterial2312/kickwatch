"use client";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { getChannel, getChannelVideos, getClips, subscribeToChannel } from "@/lib/api";
import VideoCard from "@/components/ui/VideoCard";
import { CheckCircle, ExternalLink, Users, Play, Eye, Bell, Star } from "lucide-react";
import toast from "react-hot-toast";

const TABS = ["Videos", "Clips", "About"];

export default function CreatorPage() {
  const { username } = useParams<{ username: string }>();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState("Videos");

  const { data: channel, isLoading } = useQuery({
    queryKey: ["channel", username],
    queryFn: () => getChannel(username),
  });
  const { data: videosData } = useQuery({
    queryKey: ["channel-videos", username],
    queryFn: () => getChannelVideos(username),
    enabled: !!channel,
  });
  const { data: clipsData } = useQuery({
    queryKey: ["channel-clips", channel?.id],
    queryFn: () => getClips({ creator_id: channel.id }),
    enabled: !!channel?.id,
  });

  const subscribeMut = useMutation({
    mutationFn: () => subscribeToChannel(channel.id),
    onSuccess: (data) => {
      toast.success(data?.subscribed ? "Subscribed!" : "Unsubscribed");
      qc.invalidateQueries({ queryKey: ["channel", username] });
    },
  });

  if (isLoading) return (
    <div className="animate-pulse">
      <div className="h-48 bg-yt-surface" />
      <div className="px-6 py-4 space-y-3">
        <div className="h-7 bg-yt-surface rounded-xl w-48" />
        <div className="h-4 bg-yt-surface rounded w-32" />
      </div>
    </div>
  );

  if (!channel) return (
    <div className="flex items-center justify-center min-h-[50vh] text-yt-sub text-lg">
      Creator not found.
    </div>
  );

  const stats = [
    { label: "Subscribers", value: (channel.subscriber_count || 0).toLocaleString(), icon: <Users size={15} /> },
    { label: "Videos",      value: (videosData?.total || 0).toLocaleString(),          icon: <Play size={15} /> },
    { label: "Total Views", value: (channel.total_views || 0).toLocaleString(),        icon: <Eye size={15} /> },
  ];

  const allVideos = videosData?.videos ?? [];
  const allClips = clipsData?.clips ?? [];

  return (
    <div className="min-h-screen bg-yt-bg">
      {/* Banner */}
      <div
        className="relative h-40 md:h-56 w-full overflow-hidden"
        style={{background: "linear-gradient(135deg, #071407 0%, #0d2a0d 40%, #0f0f0f 100%)"}}
      >
        <div className="absolute inset-0" style={{background: "radial-gradient(ellipse at 30% 50%, rgba(83,252,24,0.12), transparent 60%)"}} />
        <div className="absolute inset-0" style={{background: "radial-gradient(ellipse at 80% 80%, rgba(83,252,24,0.05), transparent 50%)"}} />
        <div className="absolute bottom-0 left-0 right-0 h-24" style={{background: "linear-gradient(to top, #0f0f0f, transparent)"}} />
      </div>

      <div className="px-4 md:px-8 max-w-[1400px] mx-auto">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row items-start gap-5 -mt-12 mb-6">
          {/* Avatar */}
          <div className="shrink-0 relative z-10">
            {channel.avatar ? (
              <Image
                src={channel.avatar}
                alt={`${channel.display_name} avatar`}
                width={96}
                height={96}
                className="rounded-full w-24 h-24 object-cover"
                style={{border: "4px solid #0f0f0f", boxShadow: "0 0 0 2px rgba(83,252,24,0.4)"}}
              />
            ) : (
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center text-black font-black text-4xl"
                style={{
                  background: "linear-gradient(135deg, #53FC18, #2d8a0e)",
                  border: "4px solid #0f0f0f",
                  boxShadow: "0 0 0 2px rgba(83,252,24,0.4)"
                }}
              >
                {channel.display_name?.[0]}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 sm:pt-14 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <h1 className="text-2xl md:text-3xl font-black text-yt-text tracking-tight">{channel.display_name}</h1>
              {channel.is_verified && (
                <span
                  className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full"
                  style={{background: "rgba(83,252,24,0.12)", color: "#53FC18", border: "1px solid rgba(83,252,24,0.3)"}}
                >
                  <CheckCircle size={11} /> Verified
                </span>
              )}
            </div>
            <p className="text-sm text-yt-sub mb-2">@{channel.username} · {(channel.subscriber_count || 0).toLocaleString()} subscribers</p>
            {channel.bio && <p className="text-sm text-yt-sub max-w-xl line-clamp-2 leading-relaxed">{channel.bio}</p>}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2 sm:pt-14 shrink-0">
            {channel.kick_url && (
              <a
                href={channel.kick_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-black rounded-full transition-all"
                style={{background: "linear-gradient(135deg, #53FC18, #3dd10e)", boxShadow: "0 4px 16px rgba(83,252,24,0.25)"}}
              >
                <ExternalLink size={13} /> Watch on Kick
              </a>
            )}
            <button
              onClick={() => subscribeMut.mutate()}
              disabled={subscribeMut.isPending}
              className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold rounded-full transition-all disabled:opacity-60"
              style={channel.is_subscribed
                ? {background: "rgba(83,252,24,0.12)", color: "#53FC18", border: "1px solid rgba(83,252,24,0.4)"}
                : {background: "#f1f1f1", color: "#0f0f0f"}}
            >
              <Bell size={13} /> {channel.is_subscribed ? "Subscribed ✓" : "Subscribe"}
            </button>
            <Link
              href={`/subscribe/${channel.id}`}
              className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold rounded-full transition-all"
              style={{background: "rgba(83,252,24,0.1)", color: "#53FC18", border: "1px solid rgba(83,252,24,0.3)"}}
            >
              <Star size={13} /> Premium
            </Link>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {stats.map(({ label, value, icon }) => (
            <div
              key={label}
              className="rounded-2xl p-4 text-center"
              style={{background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)"}}
            >
              <div className="flex items-center justify-center gap-1.5 text-yt-sub mb-1.5 text-xs font-medium">
                <span style={{color: "#53FC18"}}>{icon}</span> {label}
              </div>
              <p className="text-xl font-black text-yt-text">{value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex mb-6" style={{borderBottom: "1px solid rgba(255,255,255,0.07)"}}>
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-6 py-3 text-sm font-bold transition-all relative"
              style={{
                color: activeTab === tab ? "#f1f1f1" : "#aaaaaa",
                borderBottom: activeTab === tab ? "2px solid #53FC18" : "2px solid transparent",
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Videos tab */}
        {activeTab === "Videos" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 pb-12">
            {allVideos.filter((v: any) => !v.is_clip).length > 0
              ? allVideos.filter((v: any) => !v.is_clip).map((v: any) => <VideoCard key={v.id} {...v} creator={channel} />)
              : <p className="text-yt-sub col-span-4 py-16 text-center text-base">No videos yet.</p>
            }
          </div>
        )}

        {/* Clips tab */}
        {activeTab === "Clips" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 pb-12">
            {allClips.length > 0
              ? allClips.map((c: any) => (
                  <VideoCard
                    key={c.id}
                    id={c.id}
                    title={c.title}
                    mux_playback_id={c.mux_playback_id}
                    views={c.views}
                    duration={c.duration}
                    category={c.category}
                    created_at={c.created_at}
                    creator={c.creator ?? channel}
                  />
                ))
              : <p className="text-yt-sub col-span-4 py-16 text-center text-base">No clips yet.</p>
            }
          </div>
        )}

        {/* About tab */}
        {activeTab === "About" && (
          <div className="max-w-2xl pb-12 space-y-4">
            {channel.bio && (
              <div
                className="rounded-2xl p-5"
                style={{background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)"}}
              >
                <h3 className="text-xs font-black uppercase tracking-widest text-yt-sub mb-2">About</h3>
                <p className="text-sm text-yt-text leading-relaxed">{channel.bio}</p>
              </div>
            )}
            <div
              className="rounded-2xl p-5"
              style={{background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)"}}
            >
              <h3 className="text-xs font-black uppercase tracking-widest text-yt-sub mb-4">Stats</h3>
              <div className="grid grid-cols-3 gap-3">
                {stats.map(({ label, value, icon }) => (
                  <div key={label} className="text-center">
                    <div className="flex items-center justify-center gap-1 text-yt-sub mb-1 text-xs">{icon} {label}</div>
                    <p className="text-lg font-black text-yt-text">{value}</p>
                  </div>
                ))}
              </div>
            </div>
            {(channel.kick_url || channel.affiliate_url) && (
              <div
                className="rounded-2xl p-5"
                style={{background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)"}}
              >
                <h3 className="text-xs font-black uppercase tracking-widest text-yt-sub mb-3">Links</h3>
                <div className="space-y-2">
                  {channel.kick_url && (
                    <a href={channel.kick_url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm font-medium transition-colors"
                      style={{color:"#53FC18"}}>
                      <ExternalLink size={14} /> Watch on Kick
                    </a>
                  )}
                  {channel.affiliate_url && (
                    <a href={channel.affiliate_url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm font-medium transition-colors"
                      style={{color:"#53FC18"}}>
                      <ExternalLink size={14} /> Casino Affiliate Link
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
