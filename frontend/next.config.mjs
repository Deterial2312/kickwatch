/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "image.mux.com" },
      { protocol: "https", hostname: "img.clerk.com" },
      { protocol: "https", hostname: "**.cloudflare.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "**.kick.com" },
    ],
  },
  async headers() {
    return [
      {
        // Allow this site to be embedded in iframes (Jarvis dashboard etc.)
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors *;",
          },
          // Removing X-Frame-Options so CSP frame-ancestors takes precedence
          // (browsers ignore X-Frame-Options when CSP frame-ancestors is set)
        ],
      },
    ];
  },
};

export default nextConfig;
