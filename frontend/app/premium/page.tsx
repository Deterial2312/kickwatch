"use client";
import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Check, Zap, Shield, Eye, Star, Crown, Headphones } from "lucide-react";
import toast from "react-hot-toast";

const PERKS = [
  { icon: <Eye size={18} />, title: "Ad-Free Viewing", desc: "Zero interruptions. Watch everything without a single ad." },
  { icon: <Zap size={18} />, title: "Early Access", desc: "See new drops before anyone else. First in line, every time." },
  { icon: <Crown size={18} />, title: "Premium Badge", desc: "Stand out with a gold badge on your profile and comments." },
  { icon: <Shield size={18} />, title: "Exclusive Content", desc: "Premium-only streams, sessions, and behind-the-scenes access." },
  { icon: <Star size={18} />, title: "Creator Support", desc: "Your subscription directly supports the creators you love." },
  { icon: <Headphones size={18} />, title: "Priority Support", desc: "Skip the queue. Get help from our team within 2 hours." },
];

const PLANS = [
  {
    id: "monthly",
    label: "Monthly",
    price: "$4.99",
    period: "/month",
    badge: null,
    priceId: process.env.NEXT_PUBLIC_STRIPE_MONTHLY_PRICE_ID ?? "",
    desc: "Billed monthly. Cancel anytime.",
  },
  {
    id: "annual",
    label: "Annual",
    price: "$39.99",
    period: "/year",
    badge: "Save 33%",
    priceId: process.env.NEXT_PUBLIC_STRIPE_ANNUAL_PRICE_ID ?? "",
    desc: "Just $3.33/mo. Billed annually.",
  },
];

export default function PremiumPage() {
  const { getToken, isSignedIn } = useAuth();
  const router = useRouter();
  const [selected, setSelected] = useState("annual");
  const [loading, setLoading] = useState(false);

  async function handleCheckout() {
    if (!isSignedIn) { router.push("/sign-in"); return; }
    setLoading(true);
    try {
      const token = await getToken();
      const plan = PLANS.find(p => p.id === selected)!;
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payments/platform-subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ price_id: plan.priceId }),
      });
      if (!res.ok) throw new Error("Checkout failed");
      const { checkout_url } = await res.json();
      window.location.href = checkout_url;
    } catch {
      toast.error("Stripe not configured yet — coming soon!");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-yt-bg">
      {/* Hero */}
      <div className="relative overflow-hidden" style={{background:"linear-gradient(180deg,#060e03 0%,#0f0f0f 100%)"}}>
        <div className="absolute inset-0 pointer-events-none" style={{background:"radial-gradient(ellipse at 50% 0%, rgba(83,252,24,0.15), transparent 65%)"}} />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[1px]" style={{background:"linear-gradient(to right,transparent,rgba(83,252,24,0.6),transparent)"}} />

        <div className="relative max-w-4xl mx-auto px-4 pt-16 pb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-6" style={{background:"rgba(83,252,24,0.1)", color:"#53FC18", border:"1px solid rgba(83,252,24,0.3)"}}>
            <Crown size={12} /> KickWatch Premium
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight tracking-tight">
            Gambling content.<br />
            <span style={{color:"#53FC18"}}>No limits.</span>
          </h1>
          <p className="text-lg text-white/50 max-w-xl mx-auto mb-10">
            The ultimate experience for gambling content fans. Ad-free, exclusive drops, early access — all in one subscription.
          </p>

          {/* Plan toggle */}
          <div className="flex gap-3 justify-center mb-6">
            {PLANS.map(plan => (
              <button
                key={plan.id}
                onClick={() => setSelected(plan.id)}
                className="relative px-8 py-4 rounded-2xl text-left transition-all"
                style={selected === plan.id
                  ? {background:"rgba(83,252,24,0.1)", border:"2px solid #53FC18", boxShadow:"0 0 24px rgba(83,252,24,0.15)"}
                  : {background:"rgba(255,255,255,0.04)", border:"2px solid rgba(255,255,255,0.1)"}}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-black text-black" style={{background:"#53FC18"}}>
                    {plan.badge}
                  </span>
                )}
                <p className="text-xs font-bold text-yt-sub mb-1">{plan.label}</p>
                <p className="text-2xl font-black text-white">{plan.price}<span className="text-sm font-normal text-yt-faint">{plan.period}</span></p>
                <p className="text-[11px] text-yt-faint mt-1">{plan.desc}</p>
              </button>
            ))}
          </div>

          <button
            onClick={handleCheckout}
            disabled={loading}
            className="px-12 py-4 rounded-full font-black text-black text-base transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{background:"linear-gradient(135deg,#53FC18,#3dd10e)", boxShadow:"0 6px 30px rgba(83,252,24,0.4)"}}
          >
            {loading ? "Loading..." : `Get Premium`}
          </button>
          <p className="text-xs text-white/30 mt-3">Secure checkout via Stripe · Cancel anytime · 18+ only</p>
        </div>
      </div>

      {/* Perks grid */}
      <div className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-black text-center text-yt-text mb-2">Everything included</h2>
        <p className="text-sm text-center text-yt-sub mb-10">One subscription. Every benefit. No hidden fees.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PERKS.map(({ icon, title, desc }) => (
            <div key={title} className="p-5 rounded-2xl transition-all hover:border-yt-green/30" style={{background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)"}}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{background:"rgba(83,252,24,0.1)", color:"#53FC18"}}>
                {icon}
              </div>
              <h3 className="font-bold text-yt-text mb-1">{title}</h3>
              <p className="text-sm text-yt-sub leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Compare table */}
      <div className="max-w-3xl mx-auto px-4 pb-16">
        <h2 className="text-2xl font-black text-center text-yt-text mb-8">Free vs Premium</h2>
        <div className="rounded-2xl overflow-hidden" style={{border:"1px solid rgba(255,255,255,0.08)"}}>
          <div className="grid grid-cols-3 text-center text-xs font-black uppercase tracking-widest py-3" style={{background:"rgba(255,255,255,0.04)", borderBottom:"1px solid rgba(255,255,255,0.08)"}}>
            <div className="text-left px-5 text-yt-sub">Feature</div>
            <div className="text-yt-sub">Free</div>
            <div style={{color:"#53FC18"}}>Premium</div>
          </div>
          {[
            ["Watch videos", true, true],
            ["Ad-free experience", false, true],
            ["Early access drops", false, true],
            ["Premium-only content", false, true],
            ["Creator badge", false, true],
            ["Priority support", false, true],
            ["HD quality", true, true],
            ["Comments & likes", true, true],
          ].map(([feature, free, premium]) => (
            <div key={String(feature)} className="grid grid-cols-3 text-center py-3.5 text-sm" style={{borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
              <div className="text-left px-5 text-yt-text">{feature}</div>
              <div>{free ? <Check size={16} className="mx-auto text-yt-sub" /> : <span className="text-yt-faint">—</span>}</div>
              <div>{premium ? <Check size={16} className="mx-auto" style={{color:"#53FC18"}} /> : <span className="text-yt-faint">—</span>}</div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={handleCheckout}
            disabled={loading}
            className="px-10 py-3.5 rounded-full font-black text-black transition-all hover:scale-105"
            style={{background:"linear-gradient(135deg,#53FC18,#3dd10e)", boxShadow:"0 4px 24px rgba(83,252,24,0.35)"}}
          >
            Start Premium Today
          </button>
        </div>
      </div>
    </div>
  );
}
