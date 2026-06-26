"use client";
import { useParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { createSubscription } from "@/lib/api";
import { Star, Lock } from "lucide-react";
import toast from "react-hot-toast";

export default function SubscribePage() {
  const { creatorId } = useParams<{ creatorId: string }>();

  const subscribeMut = useMutation({
    mutationFn: () => createSubscription(creatorId),
    onSuccess: (data) => {
      window.location.href = data.checkout_url;
    },
    onError: () => toast.error("Failed to start checkout"),
  });

  return (
    <div className="max-w-md mx-auto mt-12">
      <div className="bg-brand-surface border border-brand-border rounded-2xl p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-brand-green/10 flex items-center justify-center mx-auto mb-4">
          <Star size={28} className="text-brand-green" />
        </div>
        <h1 className="text-2xl font-black mb-2">Premium Subscription</h1>
        <p className="text-brand-muted text-sm mb-6">
          Get access to exclusive content, early uploads, and direct interaction with this creator.
        </p>

        <div className="space-y-3 mb-6 text-left">
          {[
            "Exclusive members-only videos",
            "Early access to new uploads",
            "Priority comments",
            "Ad-free experience",
          ].map((perk) => (
            <div key={perk} className="flex items-center gap-2 text-sm">
              <Star size={14} className="text-brand-green shrink-0" />
              {perk}
            </div>
          ))}
        </div>

        <div className="border-t border-brand-border pt-6">
          <p className="text-3xl font-black mb-1">$9.99 <span className="text-base font-normal text-brand-muted">/ month</span></p>
          <p className="text-xs text-brand-muted mb-4">Cancel anytime. Powered by Stripe.</p>
          <button
            onClick={() => subscribeMut.mutate()}
            disabled={subscribeMut.isPending}
            className="w-full py-3 bg-brand-green text-black font-bold rounded-xl hover:bg-brand-green/80 transition-colors disabled:opacity-50"
          >
            {subscribeMut.isPending ? "Redirecting..." : "Subscribe Now"}
          </button>
        </div>

        <div className="flex items-center justify-center gap-1 mt-4 text-xs text-brand-muted">
          <Lock size={11} /> Secure payment via Stripe
        </div>
      </div>
    </div>
  );
}
