"use client";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { createSubscription, getChannel } from "@/lib/api";
import { Star, Lock, CheckCircle, Crown, Zap, Shield } from "lucide-react";
import toast from "react-hot-toast";

const PERKS = [
  "Exclusive members-only videos",
  "Early access to every new upload",
  "Priority comments — always seen first",
  "Ad-free experience on this channel",
  "Direct support to your favourite creator",
];

export default function SubscribePage() {
  const { creatorId } = useParams<{ creatorId: string }>();

  const { data: channel } = useQuery({
    queryKey: ["channel-by-id", creatorId],
    queryFn: () => getChannel(creatorId),
    retry: false,
  });

  const subscribeMut = useMutation({
    mutationFn: () => createSubscription(creatorId),
    onSuccess: (data) => { window.location.href = data.checkout_url; },
    onError: () => toast.error("Stripe not configured yet — coming soon!"),
  });

  const name = channel?.display_name ?? "this creator";

  return (
    <div className="min-h-screen bg-yt-bg flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        {/* Card */}
        <div className="rounded-2xl overflow-hidden" style={{border:"1px solid rgba(83,252,24,0.2)", boxShadow:"0 0 60px rgba(83,252,24,0.05)"}}>

          {/* Header */}
          <div className="relative p-8 text-center" style={{background:"linear-gradient(135deg,#060e03,#0d2e04)"}}>
            <div className="absolute inset-0 pointer-events-none" style={{background:"radial-gradient(ellipse at 50% 0%,rgba(83,252,24,0.12),transparent 70%)"}} />
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{background:"rgba(83,252,24,0.15)", border:"1px solid rgba(83,252,24,0.3)"}}>
                <Crown size={28} style={{color:"#53FC18"}} />
              </div>
              <h1 className="text-2xl font-black text-white mb-1">Support {name}</h1>
              <p className="text-sm text-white/50">Unlock exclusive perks and help them keep creating.</p>
            </div>
          </div>

          {/* Body */}
          <div className="p-6" style={{background:"rgba(255,255,255,0.02)"}}>

            {/* Perks */}
            <div className="space-y-3 mb-6">
              {PERKS.map(perk => (
                <div key={perk} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{background:"rgba(83,252,24,0.15)"}}>
                    <CheckCircle size={12} style={{color:"#53FC18"}} />
                  </div>
                  <span className="text-sm text-yt-text">{perk}</span>
                </div>
              ))}
            </div>

            {/* Price */}
            <div className="rounded-xl p-4 mb-5 text-center" style={{background:"rgba(83,252,24,0.05)", border:"1px solid rgba(83,252,24,0.15)"}}>
              <p className="text-4xl font-black text-white mb-0.5">$9.99 <span className="text-base font-normal text-yt-sub">/ month</span></p>
              <p className="text-xs text-yt-faint">Cancel anytime. No hidden fees.</p>
            </div>

            {/* CTA */}
            <button
              onClick={() => subscribeMut.mutate()}
              disabled={subscribeMut.isPending}
              className="w-full py-3.5 rounded-xl font-black text-black text-base transition-all hover:scale-[1.02] disabled:opacity-50"
              style={{background:"linear-gradient(135deg,#53FC18,#3dd10e)", boxShadow:"0 4px 20px rgba(83,252,24,0.3)"}}
            >
              {subscribeMut.isPending ? "Redirecting to Stripe..." : "Subscribe Now"}
            </button>

            <div className="flex items-center justify-center gap-1.5 mt-4 text-xs text-yt-faint">
              <Lock size={11} /> Secure payment via Stripe · 18+ only
            </div>
          </div>
        </div>

        {/* Trust badges */}
        <div className="flex items-center justify-center gap-6 mt-6 text-xs text-yt-faint">
          {[
            { icon: <Shield size={13} />, label: "Secure" },
            { icon: <Zap size={13} />, label: "Instant access" },
            { icon: <Star size={13} />, label: "Cancel anytime" },
          ].map(({ icon, label }) => (
            <div key={label} className="flex items-center gap-1.5" style={{color:"#999999"}}>
              {icon} {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
