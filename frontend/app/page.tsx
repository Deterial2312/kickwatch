"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getVideos } from "@/lib/api";
import VideoCard from "@/components/ui/VideoCard";
import CategoryFilter from "@/components/feed/CategoryFilter";
import Link from "next/link";
import { Upload } from "lucide-react";

// Mux public test assets — used for demo content so videos actually play
const MUX_DEMO_IDS = [
  "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW", // Mux official test asset
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe", // Mux secondary test
  "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW",
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
  "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW",
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
  "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW",
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
  "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW",
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
  "uNbxnGLKJ00yfbijDO8COxTOyVKT01xpxW",
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
];

// Placeholder video data so the UI looks populated before backend is wired
const DEMO: any[] = Array.from({ length: 12 }, (_, i) => ({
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
  thumbnail: null,
  mux_playback_id: MUX_DEMO_IDS[i],
  views: [4200000, 1800000, 920000, 650000, 480000, 390000, 310000, 280000, 220000, 190000, 150000, 120000][i],
  duration: [7240, 3610, 5400, 2890, 8100, 1820, 4320, 6700, 3200, 1560, 4800, 9100][i],
  category: ["Slots","Sports Betting","Poker","Crash Games","Blackjack","Roulette","Slots","Sports Betting","Baccarat","Slots","Sports Betting","Slots"][i],
  creator: {
    username: ["slotking","casinopro","pokerface","crashmaster","boblive","roulettekid","stakeclips","bettingpro","baccaratking","olympusman","accahunter","pragpro"][i],
    display_name: ["SlotKing","CasinoPro","PokerFace","CrashMaster","Bob Live","RouletteKid","StakeClips","BettingPro","BaccaratKing","OlympusMan","AccaHunter","PragPro"][i],
    avatar: null,
    is_verified: i < 6,
  },
  created_at: new Date(Date.now() - [1,3,7,14,2,5,10,21,4,8,1,6][i] * 86400000).toISOString(),
  is_promoted: i === 0,
}));

function Skeleton() {
  return (
    <div className="flex flex-col gap-3 animate-pulse">
      <div className="aspect-video rounded-xl bg-yt-surface" />
      <div className="flex gap-3">
        <div className="w-9 h-9 rounded-full bg-yt-surface shrink-0" />
        <div className="flex-1 space-y-2 pt-0.5">
          <div className="h-3.5 bg-yt-surface rounded w-full" />
          <div className="h-3.5 bg-yt-surface rounded w-5/6" />
          <div className="h-3 bg-yt-surface rounded w-1/2" />
          <div className="h-3 bg-yt-surface rounded w-1/3" />
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [category, setCategory] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["videos", category],
    queryFn: () => getVideos({ category, sort: "trending" }),
    retry: false,
  });

  // Use real data if available, otherwise show demo cards
  const videos: any[] = data?.videos?.length ? data.videos : DEMO.filter(v => !category || v.category === category);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Category chips — sticky below navbar */}
      <div className="sticky top-14 z-40 bg-yt-bg border-b border-yt-border px-4 py-2.5">
        <CategoryFilter active={category} onChange={setCategory} />
      </div>

      {/* Grid */}
      <div className="px-4 py-6">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
            {Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
            {videos.map((v: any) => <VideoCard key={v.id} {...v} />)}
          </div>
        )}

        {/* Empty state: only shown when backend returns zero results for a filtered category */}
        {!isLoading && data?.videos?.length === 0 && category && (
          <div className="flex flex-col items-center justify-center py-24 text-yt-sub gap-4">
            <span className="text-5xl">\U0001f3b0</span>
            <p className="text-base font-medium text-yt-text">No videos in {category} yet</p>
            <Link href="/upload" className="flex items-center gap-2 px-4 py-2 rounded-full bg-yt-green text-[#0f0f0f] text-sm font-bold hover:opacity-90 transition-opacity">
              <Upload size={14} /> Be the first to upload
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
