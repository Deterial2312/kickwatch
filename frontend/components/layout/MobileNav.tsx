"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Clapperboard, Upload, Crown } from "lucide-react";
import { useAuth } from "@clerk/nextjs";

const NAV = [
  { href: "/",       label: "Home",   icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/clips",  label: "Clips",  icon: Clapperboard },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/premium",label: "Premium",icon: Crown },
];

export default function MobileNav() {
  const pathname = usePathname();
  const { isSignedIn } = useAuth();

  // Hide on sign-in/sign-up
  if (pathname.startsWith("/sign-")) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden" style={{background:"rgba(15,15,15,0.97)", backdropFilter:"blur(16px)", borderTop:"1px solid rgba(255,255,255,0.07)"}}>
      <div className="flex items-center">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          const isPremium = href === "/premium";
          return (
            <Link
              key={href}
              href={href}
              className="flex-1 flex flex-col items-center gap-1 py-3 transition-all"
              aria-current={active ? "page" : undefined}
              style={active ? {color:"#53FC18"} : {color:"#999999"}}
            >
              <Icon size={22} strokeWidth={active ? 2.5 : 1.5} style={isPremium && !active ? {color:"#eab308"} : undefined} />
              <span className="text-[10px] font-semibold leading-none" style={isPremium && !active ? {color:"#eab308"} : undefined}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
      {/* Safe area for iPhone */}
      <div style={{height:"env(safe-area-inset-bottom,0px)"}} />
    </nav>
  );
}
