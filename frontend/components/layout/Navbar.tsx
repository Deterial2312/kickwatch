"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, Mic, Bell, Upload, X, ChevronLeft, Crown } from "lucide-react";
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
        <button onClick={() => setMobileSearch(false)} aria-label="Close search" className="p-2 rounded-full hover:bg-yt-hover">
          <ChevronLeft size={20} className="text-yt-sub" aria-hidden="true" />
        </button>
        <form onSubmit={submit} className="flex flex-1 items-center border border-yt-border rounded-full overflow-hidden" role="search">
          <label htmlFor="mobile-search-input" className="sr-only">Search KickWatch</label>
          <input
            id="mobile-search-input"
            autoFocus
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search"
            className="flex-1 bg-yt-bg px-4 py-2 text-sm text-yt-text outline-none placeholder:text-yt-faint"
          />
          {q && <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="px-3"><X size={16} className="text-yt-sub" aria-hidden="true" /></button>}
          <button type="submit" aria-label="Submit search" className="px-4 py-2 bg-yt-surface border-l border-yt-border hover:bg-yt-hover transition-colors">
            <Search size={16} className="text-yt-sub" aria-hidden="true" />
          </button>
        </form>
        <button aria-label="Search by voice" className="p-2 rounded-full hover:bg-yt-hover">
          <Mic size={20} className="text-yt-sub" aria-hidden="true" />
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

      {/* Kick.com logo */}
      <a href="https://kick.com" target="_blank" rel="noopener noreferrer" className="shrink-0 flex items-center opacity-80 hover:opacity-100 transition-opacity">
        <img src="https://kick.com/img/kick-logo.svg" alt="Kick" height={22} style={{height: "22px", width: "auto"}} />
      </a>

      {/* Search — desktop */}
      <form onSubmit={submit} className="flex-1 max-w-[600px] mx-auto hidden md:flex items-center gap-2" role="search">
        <div className="flex flex-1 h-10 border border-yt-border rounded-full overflow-hidden focus-within:border-[#53FC18] transition-colors bg-yt-bg">
          <label htmlFor="desktop-search-input" className="sr-only">Search KickWatch</label>
          <input
            id="desktop-search-input"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search"
            className="flex-1 px-5 text-sm text-yt-text bg-transparent outline-none placeholder:text-yt-faint"
          />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="px-2">
              <X size={16} className="text-yt-sub" aria-hidden="true" />
            </button>
          )}
          <button type="submit" aria-label="Submit search" className="w-16 bg-yt-surface border-l border-yt-border hover:bg-yt-hover transition-colors flex items-center justify-center shrink-0">
            <Search size={18} className="text-yt-sub" aria-hidden="true" />
          </button>
        </div>
        <button type="button" aria-label="Search by voice" className="w-10 h-10 rounded-full bg-yt-surface border border-yt-border hover:bg-yt-hover flex items-center justify-center transition-colors">
          <Mic size={18} className="text-yt-sub" aria-hidden="true" />
        </button>
      </form>

      {/* Right icons */}
      <div className="flex items-center gap-1 ml-auto">
        {/* Mobile search */}
        <button onClick={() => setMobileSearch(true)} aria-label="Open search" className="md:hidden w-10 h-10 rounded-full hover:bg-yt-hover flex items-center justify-center">
          <Search size={20} className="text-yt-sub" aria-hidden="true" />
        </button>

        {/* Go Premium */}
        <Link
          href="/premium"
          className="hidden md:flex items-center gap-1.5 px-3 h-9 rounded-full text-xs font-black transition-all hover:scale-105"
          style={{background:"linear-gradient(135deg,rgba(83,252,24,0.15),rgba(83,252,24,0.05))", color:"#53FC18", border:"1px solid rgba(83,252,24,0.3)"}}
        >
          <Crown size={13} /> Premium
        </Link>

        {isSignedIn && (
          <Link href="/upload" className="hidden sm:flex items-center gap-1.5 px-3 h-9 rounded-full bg-yt-surface border border-yt-border hover:bg-yt-hover transition-colors text-sm font-medium">
            <Upload size={16} className="text-yt-text" />
            <span>Upload</span>
          </Link>
        )}

        {isSignedIn && (
          <button aria-label="Notifications" className="relative w-10 h-10 rounded-full hover:bg-yt-hover flex items-center justify-center transition-colors">
            <Bell size={20} className="text-yt-sub" aria-hidden="true" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-yt-green" aria-label="New notifications" />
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
