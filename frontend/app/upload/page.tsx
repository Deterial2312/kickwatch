"use client";
import { useState, useRef, KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { Upload, Video, Scissors, X, Hash, DollarSign } from "lucide-react";

const CATEGORIES = [
  "Slots", "Sports Betting", "Poker", "Crash Games",
  "Blackjack", "Roulette", "Live Casino", "Baccarat",
  "Big Wins", "Bonuses", "High Rollers", "Strategy",
];

const SUGGESTED_TAGS = [
  "slots", "casino", "gambling", "bigwin", "bonus", "jackpot",
  "roulette", "poker", "blackjack", "crashgame", "sportsbetting",
  "roshtein", "stake", "highroller", "freespins", "multiplier",
];

type UploadType = "video" | "short";

export default function UploadPage() {
  const router = useRouter();
  const { getToken } = useAuth();

  const [type, setType] = useState<UploadType>("video");
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const addTag = (raw: string) => {
    const tag = raw.replace(/^#/, "").trim().toLowerCase().replace(/\s+/g, "");
    if (tag && !tags.includes(tag) && tags.length < 15) {
      setTags([...tags, tag]);
    }
    setTagInput("");
  };

  const onTagKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (["Enter", ",", " "].includes(e.key)) {
      e.preventDefault();
      addTag(tagInput);
    } else if (e.key === "Backspace" && !tagInput && tags.length) {
      setTags(tags.slice(0, -1));
    }
  };

  const removeTag = (t: string) => setTags(tags.filter(x => x !== t));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !title.trim()) return;
    setUploading(true);
    setProgress(5);

    try {
      const token = await getToken();
      const API = process.env.NEXT_PUBLIC_API_URL;

      // Step 1: get Mux direct upload URL
      const res = await fetch(`${API}/mux/upload-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: type === "short" ? "clip" : "video" }),
      });
      if (!res.ok) throw new Error("Failed to get upload URL");
      const { upload_url, upload_id } = await res.json();
      setProgress(15);

      // Step 2: upload file directly to Mux
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) setProgress(15 + Math.round((ev.loaded / ev.total) * 70));
        };
        xhr.onload = () => (xhr.status === 200 || xhr.status === 201 ? resolve() : reject(new Error("Upload failed")));
        xhr.onerror = () => reject(new Error("Upload error"));
        xhr.open("PUT", upload_url);
        xhr.send(file);
      });
      setProgress(88);

      // Step 3: poll until Mux creates the asset
      let assetId: string | null = null;
      for (let i = 0; i < 30; i++) {
        await new Promise(r => setTimeout(r, 3000));
        const poll = await fetch(`${API}/mux/upload/${upload_id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (poll.ok) {
          const data = await poll.json();
          if (data.status === "asset_created" && data.asset_id) { assetId = data.asset_id; break; }
          if (data.status === "errored") throw new Error("Mux processing failed");
        }
      }
      setProgress(94);

      // Step 4: save video record to DB
      const form = new FormData();
      form.append("title", title.trim());
      form.append("description", description.trim());
      form.append("category", category);
      form.append("tags", tags.join(","));
      form.append("affiliate_url", affiliateUrl.trim());
      form.append("type", type === "short" ? "clip" : "video");
      if (assetId) form.append("mux_asset_id", assetId);

      await fetch(`${API}/videos`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });

      setProgress(100);
      setDone(true);
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Something went wrong");
      setUploading(false);
    }
  }

  const inputStyle = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px",
    color: "#f1f1f1",
    outline: "none",
    transition: "border-color 0.15s",
  };

  const focusBorder = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    e.target.style.borderColor = "#53FC18";
  };
  const blurBorder = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    e.target.style.borderColor = "rgba(255,255,255,0.1)";
  };

  if (done) {
    return (
      <div className="min-h-screen bg-yt-bg flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{background: "rgba(83,252,24,0.12)", border: "2px solid rgba(83,252,24,0.4)"}}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
              <path d="M5 13l4 4L19 7" stroke="#53FC18" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h2 className="text-2xl font-black text-yt-text mb-2">Upload Complete!</h2>
          <p className="text-yt-sub mb-6 text-sm">Your {type === "short" ? "short" : "video"} is processing and will be live shortly.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => router.push("/")}
              className="px-6 py-2.5 rounded-full text-sm font-bold bg-yt-surface border border-yt-border text-yt-text hover:bg-yt-hover transition-colors">
              Home
            </button>
            <button onClick={() => { setDone(false); setFile(null); setTitle(""); setDescription(""); setTags([]); setProgress(0); }}
              className="px-6 py-2.5 rounded-full text-sm font-bold text-black transition-all"
              style={{background: "linear-gradient(135deg, #53FC18, #3dd10e)", boxShadow: "0 4px 16px rgba(83,252,24,0.3)"}}>
              Upload Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-yt-bg py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-black text-yt-text mb-1">Upload Content</h1>
        <p className="text-sm text-yt-sub mb-8">Share your gambling streams and clips with the world</p>

        {/* Type selector */}
        <div className="flex gap-3 mb-8 p-1 rounded-2xl" style={{background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)"}}>
          {([["video", "Video", Video], ["short", "Short", Scissors]] as const).map(([val, label, Icon]) => (
            <button
              key={val}
              type="button"
              onClick={() => setType(val)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all"
              style={type === val
                ? {background: "linear-gradient(135deg, #53FC18, #3dd10e)", color: "#0f0f0f", boxShadow: "0 2px 12px rgba(83,252,24,0.3)"}
                : {color: "#aaaaaa"}}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Drop zone */}
          <div
            onClick={() => fileRef.current?.click()}
            className="rounded-2xl p-10 text-center cursor-pointer transition-all"
            style={{
              background: file ? "rgba(83,252,24,0.05)" : "rgba(83,252,24,0.02)",
              border: file ? "2px solid rgba(83,252,24,0.4)" : "2px dashed rgba(83,252,24,0.2)",
            }}
          >
            <input
              ref={fileRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={e => setFile(e.target.files?.[0] ?? null)}
            />
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{background: "rgba(83,252,24,0.1)"}}>
              <Upload size={24} style={{color: "#53FC18"}} />
            </div>
            {file ? (
              <>
                <p className="font-bold text-yt-text mb-1">{file.name}</p>
                <p className="text-xs text-yt-sub">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
              </>
            ) : (
              <>
                <p className="font-bold text-yt-text mb-1">Drop your {type === "short" ? "short clip" : "video"} here</p>
                <p className="text-xs text-yt-sub mb-3">MP4, MOV · Max 50GB</p>
                <span className="inline-block px-5 py-2 rounded-full text-sm font-bold text-black"
                  style={{background: "linear-gradient(135deg, #53FC18, #3dd10e)"}}>
                  Choose File
                </span>
              </>
            )}
          </div>

          {/* Title */}
          <div>
            <label htmlFor="upload-title" className="block text-xs font-bold text-yt-sub uppercase tracking-widest mb-2">Title *</label>
            <input
              id="upload-title"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder={type === "short" ? "Insane jackpot on Book of Dead 🎰" : "Full $50k Slots Session — Book of Dead Megaways"}
              className="w-full px-4 py-3 text-sm"
              style={inputStyle}
              onFocus={focusBorder}
              onBlur={blurBorder}
            />
            <p className="text-xs text-yt-faint mt-1 text-right">{title.length}/100</p>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="upload-description" className="block text-xs font-bold text-yt-sub uppercase tracking-widest mb-2">Description</label>
            <textarea
              id="upload-description"
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Tell viewers what this is about..."
              className="w-full px-4 py-3 text-sm resize-none"
              style={{...inputStyle, borderRadius:"12px"}}
              onFocus={focusBorder as any}
              onBlur={blurBorder as any}
            />
          </div>

          {/* Category */}
          <div>
            <label htmlFor="upload-category" className="block text-xs font-bold text-yt-sub uppercase tracking-widest mb-2">Category</label>
            <select
              id="upload-category"
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full px-4 py-3 text-sm"
              style={{...inputStyle, cursor:"pointer"}}
              onFocus={focusBorder as any}
              onBlur={blurBorder as any}
            >
              {CATEGORIES.map(c => <option key={c} value={c} style={{background:"#212121"}}>{c}</option>)}
            </select>
          </div>

          {/* Hashtags */}
          <div>
            <label className="block text-xs font-bold text-yt-sub uppercase tracking-widest mb-2">
              <span className="flex items-center gap-1.5"><Hash size={11} /> Hashtags <span className="text-yt-faint normal-case font-normal">(up to 15)</span></span>
            </label>
            <div className="rounded-2xl px-3 py-2.5 min-h-[48px] flex flex-wrap gap-2 items-center"
              style={{background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)"}}>
              {tags.map(t => (
                <span key={t} className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
                  style={{background:"rgba(83,252,24,0.12)", color:"#53FC18", border:"1px solid rgba(83,252,24,0.25)"}}>
                  #{t}
                  <button type="button" onClick={() => removeTag(t)} aria-label={`Remove tag ${t}`} className="ml-0.5 opacity-70 hover:opacity-100">
                    <X size={10} aria-hidden="true" />
                  </button>
                </span>
              ))}
              {tags.length < 15 && (
                <input
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value.replace(/^#/, ""))}
                  onKeyDown={onTagKey}
                  onBlur={() => tagInput.trim() && addTag(tagInput)}
                  placeholder={tags.length === 0 ? "Type a tag and press Enter..." : "+tag"}
                  className="flex-1 min-w-[120px] bg-transparent text-sm text-yt-text outline-none placeholder:text-yt-faint"
                />
              )}
            </div>
            {/* Suggested tags */}
            <div className="flex flex-wrap gap-2 mt-2">
              {SUGGESTED_TAGS.filter(t => !tags.includes(t)).slice(0, 8).map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => addTag(t)}
                  className="px-2.5 py-1 rounded-full text-xs transition-all hover:opacity-80"
                  style={{background:"rgba(255,255,255,0.05)", color:"#999999", border:"1px solid rgba(255,255,255,0.08)"}}
                >
                  +#{t}
                </button>
              ))}
            </div>
          </div>

          {/* Affiliate URL */}
          <div>
            <label className="block text-xs font-bold text-yt-sub uppercase tracking-widest mb-2">
              <span className="flex items-center gap-1.5"><DollarSign size={11} /> Affiliate / Casino Link <span className="text-yt-faint normal-case font-normal">(optional)</span></span>
            </label>
            <input
              type="url"
              value={affiliateUrl}
              onChange={e => setAffiliateUrl(e.target.value)}
              placeholder="https://stake.com/?c=yourcode"
              className="w-full px-4 py-3 text-sm"
              style={inputStyle}
              onFocus={focusBorder}
              onBlur={blurBorder}
            />
          </div>

          {/* Monetisation note */}
          <div className="rounded-2xl p-4 text-sm" style={{background:"rgba(234,179,8,0.04)", border:"1px solid rgba(234,179,8,0.15)"}}>
            <span className="font-bold text-yellow-400">💰 Monetisation</span>
            <span className="text-yt-sub ml-2">Ad revenue and sponsorship deals unlock once your channel reaches 1,000 subscribers.</span>
          </div>

          {/* Upload progress */}
          {uploading && (
            <div>
              <div className="flex justify-between text-xs text-yt-sub mb-1.5">
                <span>{progress < 100 ? "Uploading..." : "Processing..."}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{background:"rgba(255,255,255,0.08)"}}>
                <div className="h-full rounded-full transition-all duration-300"
                  style={{width:`${progress}%`, background:"linear-gradient(90deg,#53FC18,#3dd10e)"}} />
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={!file || !title.trim() || uploading}
            className="w-full py-3.5 rounded-2xl text-base font-black text-black transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: "linear-gradient(135deg, #53FC18, #3dd10e)",
              boxShadow: file && title.trim() ? "0 4px 24px rgba(83,252,24,0.35)" : "none",
            }}
          >
            {uploading ? "Uploading..." : `Publish ${type === "short" ? "Short" : "Video"}`}
          </button>
        </form>
      </div>
    </div>
  );
}
