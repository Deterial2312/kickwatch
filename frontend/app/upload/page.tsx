"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import MuxUploader from "@mux/mux-uploader-react";
import { useMutation } from "@tanstack/react-query";
import { getMuxUploadUrl, createVideo } from "@/lib/api";
import toast from "react-hot-toast";
import { Upload, Video, Scissors } from "lucide-react";

const CATEGORIES = [
  "Slots", "Sports Betting", "Poker", "Crash Games",
  "Blackjack", "Roulette", "Live Casino", "Baccarat",
];

type UploadType = "video" | "clip";

export default function UploadPage() {
  const router = useRouter();
  const [type, setType] = useState<UploadType>("video");
  const [uploadUrl, setUploadUrl] = useState<string | null>(null);
  const [muxAssetId, setMuxAssetId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    tags: "",
    affiliate_url: "",
    kick_url: "",
  });

  const getUrlMut = useMutation({
    mutationFn: () => getMuxUploadUrl(type),
    onSuccess: (data) => setUploadUrl(data.upload_url),
    onError: () => toast.error("Failed to get upload URL — add Mux keys first"),
  });

  const submitMut = useMutation({
    mutationFn: () => {
      const payload = new FormData();
      Object.entries(form).forEach(([k, v]) => payload.append(k, v));
      payload.append("type", type);
      if (muxAssetId) payload.append("mux_asset_id", muxAssetId);
      return createVideo(payload);
    },
    onSuccess: (data) => {
      toast.success("Upload submitted!");
      router.push(type === "clip" ? "/clips" : `/video/${data.id}`);
    },
    onError: () => toast.error("Submission failed"),
  });

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-black mb-6">Upload Content</h1>

      <div className="flex rounded-xl border border-brand-border overflow-hidden mb-6">
        {(["video", "clip"] as UploadType[]).map((t) => (
          <button
            key={t}
            onClick={() => { setType(t); setUploadUrl(null); setMuxAssetId(null); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 font-semibold text-sm transition-colors ${
              type === t ? "bg-brand-green text-black" : "bg-brand-surface text-brand-muted hover:text-white"
            }`}
          >
            {t === "video" ? <Video size={16} /> : <Scissors size={16} />}
            {t === "video" ? "Long-form VOD" : "Short Clip"}
          </button>
        ))}
      </div>

      {!uploadUrl ? (
        <div className="bg-brand-surface border border-dashed border-brand-border rounded-xl p-12 text-center">
          <Upload size={40} className="mx-auto text-brand-muted mb-4" />
          <p className="text-white font-semibold mb-2">
            {type === "clip" ? "Upload your short clip" : "Upload your VOD"}
          </p>
          <p className="text-sm text-brand-muted mb-6">
            {type === "clip" ? "Vertical (9:16) or horizontal formats supported" : "MP4, MOV up to 50GB"}
          </p>
          <button
            onClick={() => getUrlMut.mutate()}
            disabled={getUrlMut.isPending}
            className="bg-brand-green text-black font-bold px-6 py-2.5 rounded-lg hover:bg-brand-green/80 transition-colors disabled:opacity-50"
          >
            {getUrlMut.isPending ? "Preparing..." : "Choose File"}
          </button>
        </div>
      ) : (
        <div className="bg-brand-surface border border-brand-border rounded-xl p-4 mb-6">
          <MuxUploader
            endpoint={uploadUrl}
            onSuccess={(e: any) => {
              setMuxAssetId(e.detail?.id ?? null);
              toast.success("Video uploaded! Fill in the details below.");
            }}
            style={{ "--uploader-accent-color": "#53FC18" } as React.CSSProperties}
          />
        </div>
      )}

      {(uploadUrl || muxAssetId) && (
        <div className="space-y-4 mt-6">
          <div>
            <label className="block text-sm font-medium mb-1.5">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. INSANE $50k slot session — Book of Dead"
              className="w-full bg-brand-surface border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white placeholder-brand-muted outline-none focus:border-brand-green"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              placeholder="Describe the session, casino, bonuses used..."
              className="w-full bg-brand-surface border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white placeholder-brand-muted outline-none focus:border-brand-green resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full bg-brand-surface border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white outline-none focus:border-brand-green"
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Tags</label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="slots, bigwin, pragmatic (comma separated)"
              className="w-full bg-brand-surface border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white placeholder-brand-muted outline-none focus:border-brand-green"
            />
          </div>
          <div className="border-t border-brand-border pt-4">
            <h3 className="text-sm font-semibold text-brand-gold mb-3">Monetisation Links</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-brand-muted mb-1">
                  Casino Affiliate Link <span className="text-brand-gold">(earns revenue)</span>
                </label>
                <input
                  type="url"
                  value={form.affiliate_url}
                  onChange={(e) => setForm({ ...form, affiliate_url: e.target.value })}
                  placeholder="https://casino.com/?ref=yourcode"
                  className="w-full bg-brand-surface border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white placeholder-brand-muted outline-none focus:border-brand-gold"
                />
              </div>
              <div>
                <label className="block text-xs text-brand-muted mb-1">Your Kick Channel URL</label>
                <input
                  type="url"
                  value={form.kick_url}
                  onChange={(e) => setForm({ ...form, kick_url: e.target.value })}
                  placeholder="https://kick.com/yourchannel"
                  className="w-full bg-brand-surface border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white placeholder-brand-muted outline-none focus:border-brand-green"
                />
              </div>
            </div>
          </div>
          <button
            onClick={() => submitMut.mutate()}
            disabled={!form.title || !muxAssetId || submitMut.isPending}
            className="w-full py-3 bg-brand-green text-black font-bold rounded-lg hover:bg-brand-green/80 transition-colors disabled:opacity-40"
          >
            {submitMut.isPending ? "Publishing..." : "Publish"}
          </button>
        </div>
      )}
    </div>
  );
}
