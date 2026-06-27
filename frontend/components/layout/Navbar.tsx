"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, Mic, Bell, Upload, X, ChevronLeft } from "lucide-react";
import { UserButton, SignInButton, useAuth } from "@clerk/nextjs";

export default function Navbar() {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const [q, setQ] = useState("");
  const [mobileSearch, setMobileSearch] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  if (mobileSearch) {
    return (
      <header className="fixed top-0 left-0 right-0 z-50 h-14 flex items-center px-2 gap-2" style={{background:"rgba(15,15,15,0.95)", backdropFilter:"blur(12px)", borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
        <button onClick={() => setMobileSearch(false)} className="p-2 rounded-full hover:bg-yt-hover">
          <ChevronLeft size={20} className="text-yt-sub" />
        </button>
        <form onSubmit={submit} className="flex flex-1 items-center border border-yt-border rounded-full overflow-hidden">
          <input
            autoFocus
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search"
            className="flex-1 bg-yt-bg px-4 py-2 text-sm text-yt-text outline-none placeholder:text-yt-faint"
          />
          {q && <button type="button" onClick={() => setQ("")} className="px-3"><X size={16} className="text-yt-sub" /></button>}
          <button type="submit" className="px-4 py-2 bg-yt-surface border-l border-yt-border hover:bg-yt-hover transition-colors">
            <Search size={16} className="text-yt-sub" />
          </button>
        </form>
        <button className="p-2 rounded-full hover:bg-yt-hover">
          <Mic size={20} className="text-yt-sub" />
        </button>
      </header>
    );
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 flex items-center px-4 gap-4" style={{background:"rgba(15,15,15,0.95)", backdropFilter:"blur(12px)", borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
      {/* Logo */}
      <Link href="/" className="flex items-center gap-1.5 shrink-0 mr-2">
        <svg width="32" height="22" viewBox="0 0 32 22" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="32" height="22" rx="5" fill="#53FC18"/>
          <polygon points="13,6 13,16 22,11" fill="#0f0f0f"/>
        </svg>
        <span className="text-yt-text font-bold text-lg tracking-tight hidden sm:block">
          KickWatch
        </span>
      </Link>

      {/* Search — desktop */}
      <form onSubmit={submit} className="flex-1 max-w-[600px] mx-auto hidden md:flex items-center gap-2">
        <div className="flex flex-1 h-10 border border-yt-border rounded-full overflow-hidden focus-within:border-[#53FC18] transition-colors bg-yt-bg">
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search"
            className="flex-1 px-5 text-sm text-yt-text bg-transparent outline-none placeholder:text-yt-faint"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} className="px-2">
              <X size={16} className="text-yt-sub" />
            </button>
          )}
          <button type="submit" className="w-16 bg-yt-surface border-l border-yt-border hover:bg-yt-hover transition-colors flex items-center justify-center shrink-0">
            <Search size={18} className="text-yt-sub" />
          </button>
        </div>
        <button type="button" className="w-10 h-10 rounded-full bg-yt-surface border border-yt-border hover:bg-yt-hover flex items-center justify-center transition-colors">
          <Mic size={18} className="text-yt-sub" />
        </button>
      </form>

      {/* Right icons */}
      <div className="flex items-center gap-1 ml-auto">
        {/* Kick.com link */}
        <a
          href="https://kick.com"
          target="_blank"
          rel="noopener noreferrer"
          title="Watch on Kick"
          className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
          style={{background: "linear-gradient(135deg, #53FC18, #3dd10e)"}}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="black" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 2h4v6.5l4-6.5h5l-5 8 5.5 12H10L7 14.5 6 16v6H2V2Z"/>
            <path d="M16 2h4v8l-4-4v-4ZM16 14l4-4v12h-4v-8Z"/>
          </svg>
        </a>

        {/* Mobile search */}
        <button onClick={() => setMobileSearch(true)} className="md:hidden w-10 h-10 rounded-full hover:bg-yt-hover flex items-center justify-center">
          <Search size={20} className="text-yt-sub" />
        </button>

        {isSignedIn && (
          <Link href="/upload" className="hidden sm:flex items-center gap-1.5 px-3 h-9 rounded-full bg-yt-surface border border-yt-border hover:bg-yt-hover transition-colors text-sm font-medium">
            <Upload size={16} className="text-yt-text" />
            <span>Upload</span>
          </Link>
        )}

        {isSignedIn && (
          <button className="relative w-10 h-10 rounded-full hover:bg-yt-hover flex items-center justify-center transition-colors">
            <Bell size={20} className="text-yt-sub" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-yt-green" />
          </button>
        )}

        {/* Auth */}
        <div className="ml-1">
          {isSignedIn ? (
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8",
                },
              }}
            />
          ) : (
            <SignInButton mode="modal">
              <button className="px-4 h-9 rounded-full border border-yt-border bg-yt-surface hover:bg-yt-hover text-sm font-medium text-yt-text transition-colors">
                Sign in
              </button>
            </SignInButton>
          )}
        </div>
      </div>
    </header>
  );
}
