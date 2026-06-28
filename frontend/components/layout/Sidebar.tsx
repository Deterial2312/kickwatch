"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { Suspense } from "react";
import {
  Home, Flame, Clapperboard, Dices, Trophy, BookOpen,
  Zap, Briefcase, ShieldCheck, History, ThumbsUp, Crown, Upload,
} from "lucide-react";
import { useAuth } from "@clerk/nextjs";

const main = [
  { href: "/",                               label: "Home",           icon: Home },
  { href: "/clips",                          label: "Clips",          icon: Clapperboard },
  { href: "/search?sort=trending",           label: "Trending",       icon: Flame },
  { href: "/search?category=Slots",          label: "Slots",          icon: Dices },
  { href: "/search?category=Sports+Betting", label: "Sports Betting", icon: Trophy },
  { href: "/search?category=Poker",          label: "Poker",          icon: BookOpen },
  { href: "/search?category=Crash+Games",    label: "Crash Games",    icon: Zap },
];

const you = [
  { href: "/upload",  label: "Upload",       icon: Upload },
  { href: "/history", label: "History",      icon: History },
  { href: "/liked",   label: "Liked Videos", icon: ThumbsUp },
];

const more = [
  { href: "/sponsorships", label: "Sponsorships", icon: Briefcase },
];

function NavItemInner({ href, label, icon: Icon }: { href: string; label: string; icon: React.ElementType }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  let active: boolean;
  if (href.includes("?")) {
    const [hrefPath, hrefQuery] = href.split("?");
    const currentQuery = searchParams.toString();
    active = pathname === hrefPath && currentQuery === hrefQuery;
  } else {
    active = pathname === href || (href !== "/" && pathname.startsWith(href));
  }
  return (
    <Link
      href={href}
      className={clsx(
        "flex items-center gap-4 px-3 py-2.5 rounded-xl text-sm transition-all",
        active
          ? "bg-yt-hover font-semibold text-yt-text"
          : "text-yt-text hover:bg-yt-hover font-normal"
      )}
    >
      <Icon size={20} className={active ? "text-yt-green" : "text-yt-sub"} />
      {label}
    </Link>
  );
}

function NavItem(props: { href: string; label: string; icon: React.ElementType }) {
  return (
    <Suspense fallback={
      <Link href={props.href} className="flex items-center gap-4 px-3 py-2.5 rounded-xl text-sm text-yt-text hover:bg-yt-hover transition-all">
        <props.icon size={20} className="text-yt-sub" />
        {props.label}
      </Link>
    }>
      <NavItemInner {...props} />
    </Suspense>
  );
}

export default function Sidebar() {
  const { isSignedIn } = useAuth();

  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 sticky top-14 h-[calc(100vh-56px)] overflow-y-auto no-scrollbar pt-3 pb-6">

      {/* Premium CTA */}
      <div className="mx-2 mb-3">
        <Link
          href="/premium"
          className="flex items-center gap-3 px-3 py-3 rounded-xl transition-all group"
          style={{background:"linear-gradient(135deg,rgba(83,252,24,0.08),rgba(83,252,24,0.03))", border:"1px solid rgba(83,252,24,0.2)"}}
        >
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{background:"rgba(83,252,24,0.15)"}}>
            <Crown size={16} style={{color:"#53FC18"}} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-yt-text leading-tight">Go Premium</p>
            <p className="text-[11px] text-yt-faint">Ad-free from $4.99/mo</p>
          </div>
        </Link>
      </div>

      <div className="px-2 space-y-0.5">
        {main.map(p => <NavItem key={p.href + p.label} {...p} />)}
      </div>

      {isSignedIn && (
        <>
          <div className="mx-3 my-3 border-t border-yt-border" />
          <div className="px-3 mb-1.5">
            <p className="text-xs font-semibold text-yt-faint px-1 uppercase tracking-wider">You</p>
          </div>
          <div className="px-2 space-y-0.5">
            {you.map(p => <NavItem key={p.href + p.label} {...p} />)}
          </div>
        </>
      )}

      <div className="mx-3 my-3 border-t border-yt-border" />
      <div className="px-2 space-y-0.5">
        {more.map(p => <NavItem key={p.href} {...p} />)}
        {isSignedIn && <NavItem href="/admin" label="Admin" icon={ShieldCheck} />}
      </div>

      <div className="mx-3 mt-4 pt-3 border-t border-yt-border">
        <div className="flex flex-wrap gap-x-3 gap-y-1 px-1 mb-2">
          <Link href="/terms" className="text-[11px] text-yt-faint hover:text-yt-sub transition-colors">Terms</Link>
          <Link href="/privacy" className="text-[11px] text-yt-faint hover:text-yt-sub transition-colors">Privacy</Link>
          <Link href="/sponsorships" className="text-[11px] text-yt-faint hover:text-yt-sub transition-colors">Advertise</Link>
        </div>
        <p className="text-[11px] text-yt-faint px-1 leading-relaxed">
          © 2026 KickWatch · 18+ only<br />
          Gamble responsibly.
        </p>
      </div>
    </aside>
  );
}
