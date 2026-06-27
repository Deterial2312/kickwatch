import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
      <div
        className="w-24 h-24 rounded-2xl flex items-center justify-center mb-6 text-5xl"
        style={{background:"rgba(83,252,24,0.06)", border:"1px solid rgba(83,252,24,0.15)"}}
      >
        🎰
      </div>
      <h1 className="text-6xl font-black text-white mb-2">404</h1>
      <p className="text-xl font-bold text-yt-text mb-2">Page not found</p>
      <p className="text-sm text-yt-sub mb-8 max-w-xs">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div className="flex gap-3">
        <Link
          href="/"
          className="px-6 py-2.5 rounded-full font-bold text-black text-sm transition-all hover:scale-105"
          style={{background:"linear-gradient(135deg,#53FC18,#3dd10e)", boxShadow:"0 4px 20px rgba(83,252,24,0.3)"}}
        >
          Back to Home
        </Link>
        <Link
          href="/search"
          className="px-6 py-2.5 rounded-full font-bold text-sm transition-all"
          style={{background:"rgba(255,255,255,0.06)", color:"#f1f1f1", border:"1px solid rgba(255,255,255,0.1)"}}
        >
          Search Videos
        </Link>
      </div>
    </div>
  );
}
