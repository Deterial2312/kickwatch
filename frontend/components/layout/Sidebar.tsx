"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  Home, Flame, Clapperboard, Dices, Trophy, BookOpen,
  Zap, LayoutGrid, Briefcase, ShieldCheck, History, ThumbsUp
} from "lucide-react";

const main = [
  { href: "/",                          label: "Home",          icon: Home },
  { href: "/clips",                     label: "Clips",         icon: Clapperboard },
  { href: "/search?sort=trending",      label: "Trending",      icon: Flame },
  { href: "/search?category=Slots",     label: "Slots",         icon: Dices },
  { href: "/search?category=Sports+Betting", label: "Sports Betting", icon: Trophy },
  { href: "/search?category=Poker",     label: "Poker",         icon: BookOpen },
  { href: "/search?category=Crash+Games", label: "Crash Games", icon: Zap },
];

const you = [
  { href: "/history",   label: "History",       icon: History },
  { href: "/liked",     label: "Liked Videos",  icon: ThumbsUp },
  { href: "/upload",    label: "Your Videos",   icon: LayoutGrid },
];

const more = [
  { href: "/sponsorships", label: "Sponsorships", icon: Briefcase },
  { href: "/admin",         label: "Admin",        icon: ShieldCheck },
];

function NavItem({ href, label, icon: Icon }: { href: string; label: string; icon: React.ElementType }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={clsx(
        "flex items-center gap-6 px-3 py-2.5 rounded-xl text-sm transition-colors",
        active
          ? "bg-yt-hover font-semibold text-yt-text"
          : "text-yt-text hover:bg-yt-hover font-normal"
      )}
    >
      <Icon size={20} className={active ? "text-yt-green" : "text-yt-text"} />
      {label}
    </Link>
  );
}

export default function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 sticky top-14 h-[calc(100vh-56px)] overflow-y-auto no-scrollbar pt-3 pb-6">
      <div className="px-2 space-y-0.5">
        {main.map(p => <NavItem key={p.href} {...p} />)}
      </div>

      <div className="mx-3 my-3 border-t border-yt-border" />

      <div className="px-3 mb-2">
        <p className="text-xs font-semibold text-yt-sub px-1">You</p>
      </div>
      <div className="px-2 space-y-0.5">
        {you.map(p => <NavItem key={p.href} {...p} />)}
      </div>

      <div className="mx-3 my-3 border-t border-yt-border" />

      <div className="px-2 space-y-0.5">
        {more.map(p => <NavItem key={p.href} {...p} />)}
      </div>

      <div className="mx-3 mt-4 pt-3 border-t border-yt-border">
        <p className="text-[11px] text-yt-faint px-1 leading-relaxed">
          © 2026 KickWatch · 18+ only<br />
          Gamble responsibly.
        </p>
      </div>
    </aside>
  );
}
