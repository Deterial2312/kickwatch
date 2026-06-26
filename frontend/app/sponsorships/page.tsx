"use client";
import { useQuery } from "@tanstack/react-query";
import { getSponsorships } from "@/lib/api";
import Image from "next/image";
import { CheckCircle, Users, Eye, Mail, Briefcase, Star, TrendingUp } from "lucide-react";

export default function SponsorshipsPage() {
  const { data, isLoading } = useQuery({ queryKey: ["sponsorships"], queryFn: getSponsorships });

  return (
    <div className="px-4 md:px-8 py-6 max-w-[1400px] mx-auto">
      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden mb-8 border border-kw-border bg-gradient-to-br from-[#1a1500] to-kw-elevated p-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,215,0,0.1),transparent_60%)]" />
        <div className="relative z-10 max-w-xl">
          <div className="flex items-center gap-2 mb-3">
            <Briefcase size={16} className="text-kw-gold" />
            <span className="text-kw-gold text-xs font-bold uppercase tracking-widest">Sponsorship Marketplace</span>
          </div>
          <h1 className="text-3xl font-black mb-2">Connect Brands with <span className="text-kw-gold">Top Creators</span></h1>
          <p className="text-kw-muted mb-5">The world's largest marketplace for gambling content sponsorships. Browse verified streamers and reach millions of engaged viewers.</p>
          <div className="flex gap-3">
            <button className="px-5 py-2.5 bg-kw-gold text-black font-bold rounded-full hover:bg-kw-gold/80 transition-colors text-sm">
              List a Deal
            </button>
            <button className="px-5 py-2.5 bg-white/10 text-white font-medium rounded-full hover:bg-white/20 transition-colors text-sm border border-white/10">
              How it works
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Verified Creators", value: "500+", icon: <Star size={18} className="text-kw-gold" /> },
          { label: "Monthly Views", value: "120M+", icon: <Eye size={18} className="text-kw-green" /> },
          { label: "Deals Completed", value: "2,400+", icon: <TrendingUp size={18} className="text-kw-green" /> },
        ].map(({ label, value, icon }) => (
          <div key={label} className="bg-kw-elevated border border-kw-border rounded-xl p-4 text-center">
            <div className="flex justify-center mb-2">{icon}</div>
            <p className="text-2xl font-black text-kw-white">{value}</p>
            <p className="text-xs text-kw-muted mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Creator grid */}
      <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
        <CheckCircle size={16} className="text-kw-green" /> Verified Creators Available for Sponsorship
      </h2>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-52 bg-kw-elevated rounded-xl border border-kw-border animate-pulse" />
          ))}
        </div>
      ) : !data?.creators?.length ? (
        <div className="text-center py-16 text-kw-muted">
          <div className="text-5xl mb-3">🎰</div>
          <p>No verified creators yet — connect the backend!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.creators.map((c: any) => (
            <div key={c.id} className="bg-kw-elevated border border-kw-border rounded-xl p-5 hover:border-kw-gold/40 transition-all hover:shadow-card group">
              <div className="flex items-center gap-3 mb-3">
                {c.avatar ? (
                  <Image src={c.avatar} alt="" width={52} height={52} className="rounded-full object-cover" />
                ) : (
                  <div className="w-13 h-13 rounded-full bg-kw-green flex items-center justify-center text-black font-black text-xl w-12 h-12">{c.display_name?.[0]}</div>
                )}
                <div>
                  <div className="flex items-center gap-1">
                    <p className="font-bold text-kw-white group-hover:text-kw-green transition-colors">{c.display_name}</p>
                    <CheckCircle size={13} className="text-kw-green" />
                  </div>
                  <p className="text-xs text-kw-muted">@{c.username}</p>
                </div>
              </div>
              {c.bio && <p className="text-sm text-kw-muted mb-3 line-clamp-2">{c.bio}</p>}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-kw-bg rounded-lg p-2 text-center">
                  <div className="flex items-center justify-center gap-1 text-kw-muted mb-0.5"><Users size={11} /></div>
                  <p className="text-sm font-bold">{(c.subscriber_count || 0).toLocaleString()}</p>
                  <p className="text-[10px] text-kw-muted">Subscribers</p>
                </div>
                <div className="bg-kw-bg rounded-lg p-2 text-center">
                  <div className="flex items-center justify-center gap-1 text-kw-muted mb-0.5"><Eye size={11} /></div>
                  <p className="text-sm font-bold">{(c.total_views || 0).toLocaleString()}</p>
                  <p className="text-[10px] text-kw-muted">Total Views</p>
                </div>
              </div>
              {c.categories?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {c.categories.map((cat: string) => (
                    <span key={cat} className="text-[10px] px-2 py-0.5 bg-kw-green/10 text-kw-green border border-kw-green/20 rounded-full">{cat}</span>
                  ))}
                </div>
              )}
              <a
                href={`mailto:${c.contact_email}?subject=Sponsorship Enquiry — KickWatch`}
                className="flex items-center justify-center gap-2 w-full py-2 bg-kw-gold/10 text-kw-gold border border-kw-gold/30 rounded-xl text-sm font-semibold hover:bg-kw-gold/20 transition-colors"
              >
                <Mail size={13} /> Contact Creator
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
