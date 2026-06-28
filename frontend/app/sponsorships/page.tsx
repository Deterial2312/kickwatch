"use client";
import { useQuery } from "@tanstack/react-query";
import { getSponsorships } from "@/lib/api";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle, Users, Eye, Mail, Briefcase, Star, TrendingUp, Zap, DollarSign, BarChart3, ArrowRight } from "lucide-react";

const HOW_IT_WORKS = [
  { icon: <Briefcase size={20} />, title: "Browse creators", desc: "Filter by category, audience size, and engagement rate to find your perfect match." },
  { icon: <Mail size={20} />, title: "Contact directly", desc: "Reach out to creators instantly via our built-in messaging. No middlemen." },
  { icon: <Zap size={20} />, title: "Launch your deal", desc: "Agree terms, sign off, and go live. Track performance in real-time." },
];

const FORMATS = [
  { label: "Dedicated Video", price: "From $500", desc: "Full session dedicated to your casino, sportsbook, or product." },
  { label: "Affiliate Placement", price: "Rev-share", desc: "Display your affiliate link throughout all of a creator's videos." },
  { label: "Shoutout / Mention", price: "From $100", desc: "30-60 second mention integrated naturally into existing content." },
  { label: "Banner / Overlay", price: "From $200", desc: "Persistent on-screen banner shown throughout live sessions and VODs." },
];

export default function SponsorshipsPage() {
  const { data, isLoading } = useQuery({ queryKey: ["sponsorships"], queryFn: getSponsorships });

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-6">

      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden mb-8 p-8 md:p-12" style={{background:"linear-gradient(135deg,#0a1500,#1a2e00,#0f0f0f)", border:"1px solid rgba(234,179,8,0.2)"}}>
        <div className="absolute inset-0 pointer-events-none" style={{background:"radial-gradient(ellipse at 80% 50%,rgba(234,179,8,0.08),transparent 60%)"}} />
        <div className="absolute top-0 left-0 w-full h-px" style={{background:"linear-gradient(to right,transparent,rgba(234,179,8,0.5),transparent)"}} />

        <div className="relative max-w-xl">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={14} className="text-yellow-400" />
            <span className="text-yellow-400 text-xs font-black uppercase tracking-widest">Sponsorship Marketplace</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight">
            Reach millions of<br /><span className="text-yellow-400">gambling fans.</span>
          </h1>
          <p className="text-white/60 mb-6 leading-relaxed">
            The world's largest marketplace for gambling content sponsorships. Connect your brand with verified streamers and reach engaged audiences across slots, poker, sports betting, and more.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="mailto:sponsors@kickwatch.tv" className="flex items-center gap-2 px-6 py-3 rounded-full font-black text-black text-sm transition-all hover:scale-105" style={{background:"linear-gradient(135deg,#eab308,#ca8a04)"}}>
              <Mail size={14} /> Get in Touch
            </a>
            <button className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm transition-all" style={{background:"rgba(255,255,255,0.08)", color:"#f1f1f1", border:"1px solid rgba(255,255,255,0.15)"}}>
              How it works <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Platform stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        {[
          { label: "Monthly Views", value: "12M+", icon: <Eye size={16} />, color: "#53FC18" },
          { label: "Verified Creators", value: "500+", icon: <CheckCircle size={16} />, color: "#eab308" },
          { label: "Active Viewers", value: "85K+", icon: <Users size={16} />, color: "#53FC18" },
          { label: "Deals Completed", value: "2,400+", icon: <DollarSign size={16} />, color: "#eab308" },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="rounded-2xl p-5 text-center" style={{background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)"}}>
            <div className="flex justify-center mb-2" style={{color}}>{icon}</div>
            <p className="text-2xl font-black text-white mb-0.5">{value}</p>
            <p className="text-xs text-yt-faint">{label}</p>
          </div>
        ))}
      </div>

      {/* How it works */}
      <div className="mb-10">
        <h2 className="text-xl font-black text-yt-text mb-6 flex items-center gap-2">
          <TrendingUp size={18} style={{color:"#eab308"}} /> How it works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOW_IT_WORKS.map(({ icon, title, desc }, i) => (
            <div key={title} className="rounded-2xl p-5" style={{background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)"}}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm text-black shrink-0" style={{background:"linear-gradient(135deg,#eab308,#ca8a04)"}}>
                  {i + 1}
                </div>
                <span style={{color:"#eab308"}}>{icon}</span>
              </div>
              <h3 className="font-bold text-yt-text mb-1">{title}</h3>
              <p className="text-sm text-yt-sub leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Deal formats */}
      <div className="mb-10">
        <h2 className="text-xl font-black text-yt-text mb-6">Deal formats</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {FORMATS.map(({ label, price, desc }) => (
            <div key={label} className="flex items-start gap-4 p-4 rounded-xl" style={{background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)"}}>
              <Star size={16} className="mt-0.5 shrink-0" style={{color:"#eab308"}} />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-bold text-yt-text text-sm">{label}</p>
                  <span className="text-xs font-bold text-yellow-400">{price}</span>
                </div>
                <p className="text-xs text-yt-sub">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Creator grid */}
      <h2 className="text-xl font-black text-yt-text mb-4 flex items-center gap-2">
        <CheckCircle size={18} style={{color:"#53FC18"}} /> Available creators
      </h2>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-52 rounded-xl animate-pulse" style={{background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)"}} />
          ))}
        </div>
      ) : !data?.creators?.length ? (
        <div className="text-center py-16 rounded-2xl" style={{background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)"}}>
          <div className="text-5xl mb-3">🎰</div>
          <p className="text-yt-text font-bold mb-1">Creators coming soon</p>
          <p className="text-sm text-yt-sub">We're onboarding our first verified creators.</p>
          <a href="mailto:creators@kickwatch.tv" className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-full text-sm font-bold text-black" style={{background:"linear-gradient(135deg,#53FC18,#3dd10e)"}}>
            Apply as a Creator
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.creators.map((c: any) => (
            <div key={c.id} className="rounded-xl p-5 transition-all hover:border-yellow-400/30 group" style={{background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)"}}>
              <div className="flex items-center gap-3 mb-3">
                {c.avatar ? (
                  <Image src={c.avatar} alt={`${c.display_name} avatar`} width={48} height={48} className="rounded-full object-cover w-12 h-12" />
                ) : (
                  <div className="w-12 h-12 rounded-full flex items-center justify-center font-black text-xl text-black" style={{background:"linear-gradient(135deg,#53FC18,#2d8a0e)"}}>
                    {c.display_name?.[0]}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <p className="font-bold text-yt-text group-hover:text-yt-green transition-colors">{c.display_name}</p>
                    <CheckCircle size={13} className="text-yt-green" />
                  </div>
                  <p className="text-xs text-yt-sub">@{c.username}</p>
                </div>
              </div>
              {c.bio && <p className="text-sm text-yt-sub mb-3 line-clamp-2">{c.bio}</p>}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="rounded-lg p-2 text-center" style={{background:"rgba(255,255,255,0.03)"}}>
                  <p className="text-sm font-bold text-yt-text">{(c.subscriber_count || 0).toLocaleString()}</p>
                  <p className="text-[10px] text-yt-faint">Subscribers</p>
                </div>
                <div className="rounded-lg p-2 text-center" style={{background:"rgba(255,255,255,0.03)"}}>
                  <p className="text-sm font-bold text-yt-text">{(c.total_views || 0).toLocaleString()}</p>
                  <p className="text-[10px] text-yt-faint">Total Views</p>
                </div>
              </div>
              {c.categories?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {c.categories.slice(0,3).map((cat: string) => (
                    <span key={cat} className="text-[10px] px-2 py-0.5 rounded-full" style={{background:"rgba(83,252,24,0.08)", color:"#53FC18", border:"1px solid rgba(83,252,24,0.2)"}}>
                      {cat}
                    </span>
                  ))}
                </div>
              )}
              <a
                href={`mailto:${c.contact_email || "sponsors@kickwatch.tv"}?subject=Sponsorship Enquiry — ${c.display_name} on KickWatch`}
                className="flex items-center justify-center gap-2 w-full py-2 rounded-xl text-sm font-bold transition-all hover:opacity-80"
                style={{background:"rgba(234,179,8,0.1)", color:"#eab308", border:"1px solid rgba(234,179,8,0.25)"}}
              >
                <Mail size={13} /> Contact Creator
              </a>
            </div>
          ))}
        </div>
      )}

      {/* CTA */}
      <div className="mt-12 text-center p-10 rounded-2xl" style={{background:"linear-gradient(135deg,#0a1500,#1a2e00)", border:"1px solid rgba(234,179,8,0.15)"}}>
        <p className="text-xs font-black uppercase tracking-widest text-yellow-400 mb-3">Ready to advertise?</p>
        <h3 className="text-2xl font-black text-white mb-3">Start reaching gambling fans today</h3>
        <p className="text-sm text-white/50 mb-6 max-w-md mx-auto">Our team will match you with the right creators and put together a bespoke proposal.</p>
        <a href="mailto:sponsors@kickwatch.tv" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-black text-black transition-all hover:scale-105" style={{background:"linear-gradient(135deg,#eab308,#ca8a04)", boxShadow:"0 4px 20px rgba(234,179,8,0.3)"}}>
          <Mail size={15} /> Contact Sales Team
        </a>
      </div>
    </div>
  );
}
