"use client";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { getChannel, getChannelVideos, subscribeToChannel } from "@/lib/api";
import VideoCard from "@/components/ui/VideoCard";
import { CheckCircle, ExternalLink, Users, Play, Eye, Bell, Link as LinkIcon, Star } from "lucide-react";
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

  const subscribeMut = useMutation({
    mutationFn: () => subscribeToChannel(channel.id),
    onSuccess: () => { toast.success("Subscribed!"); qc.invalidateQueries({ queryKey: ["channel", username] }); },
  });

  if (isLoading) return (
    <div className="animate-pulse">
      <div className="h-40 bg-kw-elevated" />
      <div className="px-6 py-4 space-y-3">
        <div className="h-6 bg-kw-elevated rounded w-48" />
        <div className="h-4 bg-kw-elevated rounded w-32" />
      </div>
    </div>
  );

  if (!channel) return <div className="p-8 text-kw-muted text-center">Creator not found.</div>;

  const stats = [
    { label: "Subscribers", value: (channel.subscriber_count || 0).toLocaleString(), icon: <Users size={16} /> },
    { label: "Videos",      value: (videosData?.total || 0).toLocaleString(),          icon: <Play size={16} /> },
    { label: "Total Views", value: (channel.total_views || 0).toLocaleString(),        icon: <Eye size={16} /> },
  ];

  // Filter clips vs videos by duration or type flag
  const allVideos = videosData?.videos ?? [];
  const clips = allVideos.filter((v: any) => v.is_clip || (v.duration && v.duration < 60));
  const videos = allVideos.filter((v: any) => !v.is_clip && !(v.duration && v.duration < 60));

  return (
    <div>
      {/* Banner */}
      <div className="relative h-36 md:h-52 bg-gradient-to-br from-[#0a1f0a] via-kw-elevated to-kw-bg overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(83,252,24,0.08),transparent_70%)]" />
        <div className="absolute inset-0 opacity-5 text-[200px] flex items-center justify-center select-none">🎰</div>
      </div>

      {/* Profile header */}
      <div className="px-4 md:px-8 pb-0">
        <div className="flex flex-col sm:flex-row items-start gap-4 -mt-10 mb-5">
          {channel.avatar ? (
            <Image src={channel.avatar} alt="" width={88} height={88} className="rounded-full w-20 h-20 md:w-22 md:h-22 border-4 border-kw-bg object-cover relative z-10" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-kw-green border-4 border-kw-bg flex items-center justify-center text-black font-black text-3xl relative z-10 shrink-0">
              {channel.display_name?.[0]}
            </div>
          )}
          <div className="flex-1 sm:pt-12">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-xl md:text-2xl font-black text-kw-white">{channel.display_name}</h1>
              {channel.is_verified && (
                <span className="flex items-center gap-1 bg-kw-green/10 border border-kw-green/30 text-kw-green text-xs font-bold px-2 py-0.5 rounded-full">
                  <CheckCircle size={11} /> Verified
                </span>
              )}
            </div>
            <p className="text-sm text-kw-muted mb-3">@{channel.username} · {(channel.subscriber_count || 0).toLocaleString()} subscribers</p>
            {channel.bio && <p className="text-sm text-kw-muted max-w-xl line-clamp-2">{channel.bio}</p>}
          </div>
          <div className="flex gap-2 sm:pt-12 shrink-0">
            {channel.kick_url && (
              <a href={channel.kick_url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 bg-kw-green text-black text-sm font-bold rounded-full hover:bg-kw-green/80 transition-colors">
                <ExternalLink size={13} /> Watch on Kick
              </a>
            )}
            <button
              onClick={() => subscribeMut.mutate()}
              disabled={channel.is_subscribed}
              className="flex items-center gap-1.5 px-4 py-2 bg-kw-white text-kw-bg text-sm font-bold rounded-full hover:bg-kw-white/80 transition-colors disabled:opacity-60"
            >
              <Bell size={13} /> {channel.is_subscribed ? "Subscribed" : "Subscribe"}
            </button>
            <Link
              href={`/subscribe/${channel.id}`}
              className="flex items-center gap-1.5 px-4 py-2 bg-kw-green text-black text-sm font-bold rounded-full hover:bg-kw-green/80 transition-colors"
            >
              <Star size={13} /> Premium
            </Link>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          {stats.map(({ label, value, icon }) => (
            <div key={label} className="bg-kw-elevated border border-kw-border rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-kw-muted mb-1 text-xs">{icon} {label}</div>
              <p className="text-lg font-black text-kw-white">{value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-kw-border mb-5">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === tab
                                 ? "border-kw-white text-kw-white"
                  : "border-transparent text-kw-muted hover:text-kw-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Videos tab */}
        {activeTab === "Videos" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8">
            {videosData?.videos?.map((v: any) => <VideoCard key={v.id} {...v} creator={channel} />) ?? (
              <p className="text-kw-muted col-span-3 py-12 text-center">No videos yet.</p>
            )}
          </div>
        )}

        {/* Clips tab */}
        {activeTab === "Clips" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8">
            {videosData?.videos?.filter((v: any) => v.is_clip || v.duration < 60).map((v: any) => (
              <VideoCard key={v.id} {...v} creator={channel} />
            )) ?? <p className="text-kw-muted col-span-3 py-12 text-center">No clips yet.</p>}
          </div>
        )}

        {/* About tab */}
        {activeTab === "About" && (
          <div className="max-w-xl space-y-4 text-sm text-kw-muted">
            {channel.bio && <p>{channel.bio}</p>}
            {channel.kick_url && (
              <p>Kick: <a href={channel.kick_url} target="_blank" rel="noopener noreferrer" className="text-kw-green hover:underline">{channel.kick_url}</a></p>
            )}
            <div className="pt-2 grid grid-cols-3 gap-3">
              {stats.map(({ label, value, icon }) => (
                <div key={label} className="bg-kw-elevated border border-kw-border rounded-xl p-3 text-center">
                  <div className="flex items-center justify-center gap-1 text-kw-muted mb-1 text-xs">{icon} {label}</div>
                  <p className="text-lg font-black text-kw-white">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
