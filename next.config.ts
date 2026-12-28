import type { NextConfig } from "next";

// Every public path on the Wix site (sitemap + nav, recovered 2026-12-15).
// "/" and "/contact" keep their paths. The rest move permanently.
const wixRedirects = [
  { source: "/blank", destination: "/team" }, // Wix "TEAM" page, unlinked from the nav
  { source: "/projects", destination: "/services" }, // Wix template placeholder page
  { source: "/portfolio-collections", destination: "/services" },
  { source: "/portfolio-collections/:path*", destination: "/services" },
  { source: "/privacy-policy", destination: "/privacy" },
  { source: "/accessibility-statement", destination: "/accessibility" },
  { source: "/home", destination: "/" },
];

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const immutable = { key: "Cache-Control", value: "public, max-age=31536000, immutable" };

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Phones on the same Wi-Fi can open `npm run dev` by LAN IP.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.local"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 80],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: "(?<sub>.+)\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      { source: "/photos/:path*", headers: [immutable] },
      { source: "/signature/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] },
      { source: "/brand/:path*", headers: [immutable] },
      { source: "/pwa/:path*", headers: [immutable] },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
  async redirects() {
    return wixRedirects.map((r) => ({ ...r, permanent: true }));
  },
};

export default nextConfig;
