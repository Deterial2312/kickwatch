"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { Upload, Video, Scissors, CheckCircle } from "lucide-react";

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
    title: "", description: "", category: "", tags: "", affiliate_url: "", kick_url: "",
  });

  async function getUploadUrl() {
    setError(""); setUploading(true);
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
    } catch { setError("Failed to get upload URL. Make sure you are signed in."); }
    finally { setUploading(false); }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !uploadUrl) return;
    setUploading(true); setError("");
    try {
      const res = await fetch(uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
      if (!res.ok) throw new Error("Upload failed");
      if (uploadId) {
        const token = await getToken();
        let assetId: string | null = null;
        for (let i = 0; i < 30; i++) {
          await new Promise((r) => setTimeout(r, 2000));
          const pollRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/mux/upload/${uploadId}`, { headers: { Authorization: `Bearer ${token}` } });
          if (pollRes.ok) {
            const pollData = await pollRes.json();
            if (pollData.status === "asset_created" && pollData.asset_id) { assetId = pollData.asset_id; break; }
            if (pollData.status === "errored") throw new Error("Mux processing error");
          }
        }
        if (assetId) setMuxAssetId(assetId);
      }
      setUploaded(true);
    } catch { setError("Upload failed. Please try again."); }
    finally { setUploading(false); }
  }

  async function handleSubmit() {
    if (!form.title) return;
    setSubmitting(true); setError("");
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([k, v]) => payload.append(k, v));
      payload.append("type", type);
      if (muxAssetId) payload.append("mux_asset_id", muxAssetId);
      const token = await getToken();
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/videos`, {
        method: "POST", headers: { Authorization: `Bearer ${token}` }, body: payload,
      });
      if (!res.ok) throw new Error("Submit failed");
      const data = await res.json();
      router.push(type === "clip" ? "/clips" : `/video/${data.id}`);
    } catch { setError("Submission failed. Please try again."); }
    finally { setSubmitting(false); }
  }

  const inputClass = "w-full bg-transparent text-sm text-yt-text placeholder:text-yt-faint outline-none py-2.5 px-4 rounded-xl transition-colors";
  const inputStyle = {background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)"};
  const inputFocus = (e: React.FocusEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>) => {
    e.target.style.borderColor = "#53FC18";
  };
  const inputBlur = (e: React.FocusEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>) => {
    e.target.style.borderColor = "rgba(255,255,255,0.1)";
  };

  return (
    <div className="min-h-screen bg-yt-bg py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-yt-text tracking-tight mb-1">Upload Content</h1>
          <p className="text-yt-sub text-sm">Share your gambling streams and clips with the world</p>
        </div>

        {/* Type selector */}
        <div className="flex rounded-2xl overflow-hidden mb-6 p-1" style={{background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)"}}>
          {(["video", "clip"] as UploadType[]).map((t) => (
            <button
              key={t}
              onClick={() => { setType(t); setUploadUrl(null); setMuxAssetId(null); setUploaded(false); }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 font-bold text-sm rounded-xl transition-all duration-200"
              style={type === t
                ? {background:"linear-gradient(135deg,#53FC18,#3dd10e)", color:"#000"}
                : {color:"#aaaaaa"}}
            >
              {t === "video" ? <Video size={16} /> : <Scissors size={16} />}
              {t === "video" ? "Long-form VOD" : "Short Clip"}
            </button>
          ))}
        </div>

        {/* Upload zone */}
        {!uploadUrl ? (
          <div
            className="rounded-2xl p-12 text-center mb-6"
            style={{background:"rgba(83,252,24,0.03)", border:"2px dashed rgba(83,252,24,0.25)"}}
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{background:"rgba(83,252,24,0.1)"}}
            >
              <Upload size={28} style={{color:"#53FC18"}} />
            </div>
            <p className="text-yt-text font-bold text-lg mb-1">
              {type === "clip" ? "Upload your short clip" : "Upload your VOD"}
            </p>
            <p className="text-sm text-yt-sub mb-6">
              {type === "clip" ? "Vertical (9:16) or horizontal · Max 10GB" : "MP4, MOV · Max 50GB"}
            </p>
            <button
              onClick={getUploadUrl}
              disabled={uploading}
              className="px-8 py-3 font-bold text-black rounded-full disabled:opacity-50 transition-all"
              style={{background:"linear-gradient(135deg,#53FC18,#3dd10e)", boxShadow:"0 4px 20px rgba(83,252,24,0.3)"}}
            >
              {uploading ? "Preparing..." : "Choose File"}
            </button>
          </div>
        ) : !uploaded ? (
          <div className="rounded-2xl p-6 mb-6 text-center" style={{background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)"}}>
            <p className="text-yt-text font-bold mb-4">Select your file to upload</p>
            <input
              type="file" accept="video/*" onChange={handleFileChange} disabled={uploading}
              className="block w-full text-sm text-yt-sub file:mr-4 file:py-2 file:px-5 file:rounded-full file:border-0 file:text-sm file:font-bold file:text-black cursor-pointer"
              style={{"--file-bg":"#53FC18"} as any}
            />
            {uploading && (
              <div className="mt-4">
                <div className="h-1 rounded-full overflow-hidden" style={{background:"rgba(255,255,255,0.1)"}}>
                  <div className="h-full rounded-full animate-pulse" style={{background:"#53FC18", width:"60%"}} />
                </div>
                <p className="text-xs mt-2" style={{color:"#53FC18"}}>Uploading...</p>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl p-4 mb-6 flex items-center gap-3" style={{background:"rgba(83,252,24,0.08)", border:"1px solid rgba(83,252,24,0.3)"}}>
            <CheckCircle size={20} style={{color:"#53FC18"}} />
            <p className="font-bold" style={{color:"#53FC18"}}>Video uploaded! Fill in the details below.</p>
          </div>
        )}

        {/* Form */}
        {uploadUrl && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-yt-sub mb-2 uppercase tracking-wider">Title *</label>
              <input type="text" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})}
                placeholder="e.g. INSANE $50k slot session — Book of Dead"
                className={inputClass} style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
            </div>
            <div>
              <label className="block text-xs font-bold text-yt-sub mb-2 uppercase tracking-wider">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})}
                rows={4} placeholder="Describe the session, casino, bonuses used..."
                className="w-full bg-transparent text-sm text-yt-text placeholder:text-yt-faint outline-none py-2.5 px-4 rounded-xl transition-colors resize-none"
                style={inputStyle}
                onFocus={(e) => e.target.style.borderColor = "#53FC18"}
                onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"} />
            </div>
            <div>
              <label className="block text-xs font-bold text-yt-sub mb-2 uppercase tracking-wider">Category</label>
              <select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}
                className="w-full bg-yt-bg text-sm text-yt-text outline-none py-2.5 px-4 rounded-xl transition-colors"
                style={inputStyle} onFocus={inputFocus} onBlur={inputBlur}>
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-yt-sub mb-2 uppercase tracking-wider">Tags</label>
              <input type="text" value={form.tags} onChange={(e) => setForm({...form, tags: e.target.value})}
                placeholder="slots, bigwin, pragmatic (comma separated)"
                className={inputClass} style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
            </div>

            <div className="rounded-2xl p-5 space-y-4" style={{background:"rgba(234,179,8,0.04)", border:"1px solid rgba(234,179,8,0.2)"}}>
              <h3 className="text-xs font-black uppercase tracking-widest text-yellow-400">Monetisation Links</h3>
              <div>
                <label className="block text-xs text-yt-sub mb-2">Casino Affiliate Link <span className="text-yellow-400">(earns revenue)</span></label>
                <input type="url" value={form.affiliate_url} onChange={(e) => setForm({...form, affiliate_url: e.target.value})}
                  placeholder="https://casino.com/?ref=yourcode"
                  className={inputClass} style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = "#eab308"}
                  onBlur={inputBlur} />
              </div>
              <div>
                <label className="block text-xs text-yt-sub mb-2">Your Kick Channel URL</label>
                <input type="url" value={form.kick_url} onChange={(e) => setForm({...form, kick_url: e.target.value})}
                  placeholder="https://kick.com/yourchannel"
                  className={inputClass} style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
              </div>
            </div>

            {error && (
              <div className="rounded-xl p-3 text-sm" style={{background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.3)", color:"#f87171"}}>
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={submitting || !uploaded || !form.title}
              className="w-full py-3.5 font-black text-black rounded-xl disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
              style={{background:"linear-gradient(135deg,#53FC18,#3dd10e)", boxShadow: submitting || !uploaded || !form.title ? "none" : "0 4px 20px rgba(83,252,24,0.3)"}}
            >
              <Upload size={18} />
              {submitting ? "Publishing..." : "Publish"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
