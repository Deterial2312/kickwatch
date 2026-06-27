import { SignIn } from "@clerk/nextjs";
import Link from "next/link";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex" style={{background:"#0f0f0f"}}>
      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] shrink-0 p-12 relative overflow-hidden" style={{background:"linear-gradient(160deg,#060e03 0%,#0d2e04 50%,#0f0f0f 100%)"}}>
        {/* Glow */}
        <div className="absolute inset-0 pointer-events-none" style={{background:"radial-gradient(ellipse at 30% 40%,rgba(83,252,24,0.15),transparent 65%)"}} />
        <div className="absolute top-0 right-0 w-px h-full" style={{background:"linear-gradient(to bottom,transparent,rgba(83,252,24,0.3),transparent)"}} />

        {/* Logo */}
        <div className="relative flex items-center gap-2">
          <svg width="36" height="24" viewBox="0 0 32 22" fill="none">
            <rect width="32" height="22" rx="5" fill="#53FC18"/>
            <polygon points="13,6 13,16 22,11" fill="#0f0f0f"/>
          </svg>
          <span className="text-white font-black text-xl tracking-tight">KickWatch</span>
        </div>

        {/* Center copy */}
        <div className="relative">
          <p className="text-xs font-black uppercase tracking-widest mb-4" style={{color:"#53FC18"}}>The #1 Gambling Content Platform</p>
          <h2 className="text-3xl font-black text-white leading-tight mb-4">
            Watch the world's biggest casino sessions in one place.
          </h2>
          <div className="space-y-3 mt-6">
            {[
              "🎰 Slots, poker, crash games & more",
              "⚡ TikTok-style clips feed",
              "👑 Premium ad-free experience",
              "📤 Upload & monetise your content",
            ].map(f => (
              <div key={f} className="flex items-center gap-2 text-sm text-white/70">{f}</div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <p className="relative text-xs text-white/30">© 2026 KickWatch · 18+ only · Gamble responsibly</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="lg:hidden flex items-center gap-2 mb-8">
          <svg width="32" height="22" viewBox="0 0 32 22" fill="none">
            <rect width="32" height="22" rx="5" fill="#53FC18"/>
            <polygon points="13,6 13,16 22,11" fill="#0f0f0f"/>
          </svg>
          <span className="text-white font-black text-lg">KickWatch</span>
        </div>

        <SignIn
          appearance={{
            variables: {
              colorPrimary: "#53FC18",
              colorBackground: "#1a1a1a",
              colorText: "#f1f1f1",
              colorTextSecondary: "#aaaaaa",
              colorInputBackground: "#0f0f0f",
              colorInputText: "#f1f1f1",
              borderRadius: "12px",
              fontFamily: "Inter, system-ui, sans-serif",
            },
            elements: {
              card: "shadow-2xl",
              headerTitle: "text-white font-black",
              formButtonPrimary: "font-bold",
              footerActionLink: "font-semibold",
            },
          }}
        />

        <p className="mt-6 text-xs text-yt-faint text-center">
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="font-semibold hover:underline" style={{color:"#53FC18"}}>
            Sign up free
          </Link>
        </p>
      </div>
    </div>
  );
}
