import { SignUp } from "@clerk/nextjs";
import Link from "next/link";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex" style={{background:"#0f0f0f"}}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] shrink-0 p-12 relative overflow-hidden" style={{background:"linear-gradient(160deg,#060e03 0%,#0d2e04 50%,#0f0f0f 100%)"}}>
        <div className="absolute inset-0 pointer-events-none" style={{background:"radial-gradient(ellipse at 30% 40%,rgba(83,252,24,0.15),transparent 65%)"}} />
        <div className="absolute top-0 right-0 w-px h-full" style={{background:"linear-gradient(to bottom,transparent,rgba(83,252,24,0.3),transparent)"}} />
        <div className="relative flex items-center gap-2">
          <svg width="36" height="24" viewBox="0 0 32 22" fill="none">
            <rect width="32" height="22" rx="5" fill="#53FC18"/>
            <polygon points="13,6 13,16 22,11" fill="#0f0f0f"/>
          </svg>
          <span className="text-white font-black text-xl tracking-tight">KickWatch</span>
        </div>
        <div className="relative">
          <p className="text-xs font-black uppercase tracking-widest mb-4" style={{color:"#53FC18"}}>Join for free today</p>
          <h2 className="text-3xl font-black text-white leading-tight mb-6">Upload. Watch. Earn.</h2>
          <div className="space-y-4">
            {[
              { title: "Watch unlimited content", desc: "Slots, poker, crash games and more from top streamers." },
              { title: "Upload your highlights", desc: "Share your biggest wins with the community." },
              { title: "Monetise your channel", desc: "Earn through affiliates, sponsorships and premium subs." },
            ].map(({ title, desc }) => (
              <div key={title} className="flex gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{background:"rgba(83,252,24,0.2)"}}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                    <path d="M5 13l4 4L19 7" stroke="#53FC18" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{title}</p>
                  <p className="text-xs mt-0.5" style={{color:"rgba(255,255,255,0.45)"}}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs" style={{color:"rgba(255,255,255,0.25)"}}>© 2026 KickWatch · 18+ only · Gamble responsibly</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="lg:hidden flex items-center gap-2 mb-8">
          <svg width="32" height="22" viewBox="0 0 32 22" fill="none">
            <rect width="32" height="22" rx="5" fill="#53FC18"/>
            <polygon points="13,6 13,16 22,11" fill="#0f0f0f"/>
          </svg>
          <span className="text-white font-black text-lg">KickWatch</span>
        </div>
        <SignUp
          appearance={{
            variables: {
              colorPrimary: "#53FC18",
              colorBackground: "#1a1a1a",
              colorText: "#f1f1f1",
              colorTextSecondary: "#aaaaaa",
              colorInputBackground: "#0f0f0f",
              colorInputText: "#f1f1f1",
              borderRadius: "12px",
            },
            elements: {
              card: "shadow-2xl",
              headerTitle: "font-black",
              formButtonPrimary: "font-bold",
            },
          }}
        />
        <p className="mt-6 text-xs text-center" style={{color:"#999999"}}>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-semibold hover:underline" style={{color:"#53FC18"}}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
