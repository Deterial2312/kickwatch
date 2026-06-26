"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { Upload, Video, Scissors } from "lucide-react";

const CATEGORIES = [
  "Slots", "Sports Betting", "Poker", "Crash Games",
  "Blackjack", "Roulette", "Live Casino", "Baccarat",
];

type UploadType = "video" | "clip";

export default function UploadPage() {
  const router = useRouter();
  const { getToken } = useAuth();
  const [type, setType] = useState<UploadType>("video");
  const [uploadUrl, setUploadUrl] = useState<string | null>(null);
  const [muxAssetId, setMuxAssetId] = useState<string | null>(null);
  const [uploadId, setUploadId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    tags: "",
    affiliate_url: "",
    kick_url: "",
  });

  async function getUploadUrl() {
    setError("");
    setUploading(true);
    try {
      const token = await getToken();
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/mux/upload-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setUploadUrl(data.upload_url);
      setUploadId(data.upload_id ?? null);
    } catch {
      setError("Failed to get upload URL. Make sure you are signed in.");
    } finally {
      setUploading(false);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !uploadUrl) return;
    setUploading(true);
    setError("");
    try {
      const res = await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      if (!res.ok) throw new Error("Upload failed");

      // Poll Mux for the asset_id (Mux doesn't return it on the PUT response)
      if (uploadId) {
        const token = await getToken();
        let assetId: string | null = null;
        for (let i = 0; i < 30; i++) {
          await new Promise((r) => setTimeout(r, 2000));
          const pollRes = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/mux/upload/${uploadId}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (pollRes.ok) {
            const pollData = await pollRes.json();
            if (pollData.status === "asset_created" && pollData.asset_id) {
              assetId = pollData.asset_id;
              break;
            }
            if (pollData.status === "errored") throw new Error("Mux processing error");
          }
        }
        if (assetId) setMuxAssetId(assetId);
      }

      setUploaded(true);
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit() {
    if (!form.title) return;
    setSubmitting(true);
    setError("");
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([k, v]) => payload.append(k, v));
      payload.append("type", type);
      if (muxAssetId) payload.append("mux_asset_id", muxAssetId);

      const token = await getToken();
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/videos`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: payload,
      });
      if (!res.ok) throw new Error("Submit failed");
      const data = await res.json();
      router.push(type === "clip" ? "/clips" : `/video/${data.id}`);
    } catch {
      setError("Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-yt-text mb-6">Upload Content</h1>

      {/* Type selector */}
      <div className="flex rounded-xl border border-yt-border overflow-hidden mb-6">
        {(["video", "clip"] as UploadType[]).map((t) => (
          <button
            key={t}
            onClick={() => { setType(t); setUploadUrl(null); setMuxAssetId(null); setUploaded(false); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 font-semibold text-sm transition-colors ${
              type === t ? "bg-yt-green text-black" : "bg-yt-surface text-yt-sub hover:text-yt-text"
            }`}
          >
            {t === "video" ? <Video size={16} /> : <Scissors size={16} />}
            {t === "video" ? "Long-form VOD" : "Short Clip"}
          </button>
        ))}
      </div>

      {/* Upload zone */}
      {!uploadUrl ? (
        <div className="bg-yt-surface border border-dashed border-yt-border rounded-xl p-12 text-center mb-6">
          <Upload size={40} className="mx-auto text-yt-faint mb-4" />
          <p className="text-yt-text font-semibold mb-2">
            {type === "clip" ? "Upload your short clip" : "Upload your VOD"}
          </p>
          <p className="text-sm text-yt-sub mb-6">
            {type === "clip" ? "Vertical (9:16) or horizontal formats supported" : "MP4, MOV up to 50GB"}
          </p>
          <button
            onClick={getUploadUrl}
            disabled={uploading}
            className="bg-yt-green text-black font-bold px-6 py-2.5 rounded-lg hover:bg-yt-green/80 transition-colors disabled:opacity-50"
          >
            {uploading ? "Preparing..." : "Choose File"}
          </button>
        </div>
      ) : !uploaded ? (
        <div className="bg-yt-surface border border-yt-border rounded-xl p-6 mb-6 text-center">
          <p className="text-yt-text font-semibold mb-4">Select your file to upload</p>
          <input
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="block w-full text-sm text-yt-sub file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-yt-green file:text-black file:font-bold hover:file:bg-yt-green/80 cursor-pointer"
          />
          {uploading && <p className="text-yt-green text-sm mt-3 animate-pulse">Uploading...</p>}
        </div>
      ) : (
        <div className="bg-yt-green/10 border border-yt-green/30 rounded-xl p-4 mb-6 text-center">
          <p className="text-yt-green font-semibold">Video uploaded! Fill in the details below.</p>
        </div>
      )}

      {/* Form — shown after upload zone is ready */}
      {uploadUrl && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-yt-sub mb-1.5">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. INSANE $50k slot session — Book of Dead"
              className="w-full bg-yt-surface border border-yt-border rounded-lg px-4 py-2.5 text-sm text-yt-text placeholder:text-yt-faint outline-none focus:border-yt-green"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-yt-sub mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              placeholder="Describe the session, casino, bonuses used..."
              className="w-full bg-yt-surface border border-yt-border rounded-lg px-4 py-2.5 text-sm text-yt-text placeholder:text-yt-faint outline-none focus:border-yt-green resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-yt-sub mb-1.5">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full bg-yt-surface border border-yt-border rounded-lg px-4 py-2.5 text-sm text-yt-text outline-none focus:border-yt-green"
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-yt-sub mb-1.5">Tags</label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="slots, bigwin, pragmatic (comma separated)"
              className="w-full bg-yt-surface border border-yt-border rounded-lg px-4 py-2.5 text-sm text-yt-text placeholder:text-yt-faint outline-none focus:border-yt-green"
            />
          </div>

          <div className="border-t border-yt-border pt-4">
            <h3 className="text-sm font-semibold text-yellow-400 mb-3">Monetisation Links</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-yt-sub mb-1">
                  Casino Affiliate Link <span className="text-yellow-400">(earns revenue)</span>
                </label>
                <input
                  type="url"
                  value={form.affiliate_url}
                  onChange={(e) => setForm({ ...form, affiliate_url: e.target.value })}
                  placeholder="https://casino.com/?ref=yourcode"
                  className="w-full bg-yt-surface border border-yt-border rounded-lg px-4 py-2.5 text-sm text-yt-text placeholder:text-yt-faint outline-none focus:border-yellow-400"
                />
              </div>
              <div>
                <label className="block text-xs text-yt-sub mb-1">Your Kick Channel URL</label>
                <input
                  type="url"
                  value={form.kick_url}
                  onChange={(e) => setForm({ ...form, kick_url: e.target.value })}
                  placeholder="https://kick.com/yourchannel"
                  className="w-full bg-yt-surface border border-yt-border rounded-lg px-4 py-2.5 text-sm text-yt-text placeholder:text-yt-faint outline-none focus:border-yt-green"
                />
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={submitting || !uploaded || !form.title}
            className="w-full bg-yt-green text-black font-bold py-3 rounded-xl hover:bg-yt-green/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Upload size={18} />
            {submitting ? "Publishing..." : "Publish"}
          </button>
        </div>
      )}
    </div>
  );
}
