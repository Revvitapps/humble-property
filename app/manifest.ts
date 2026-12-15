import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Humble Property Integrity Group",
    short_name: "Humble Property",
    description: "Professional association and business operations consulting in Northwest Florida.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    categories: ["business", "productivity"],
    background_color: "#12374B",
    theme_color: "#12374B",
    shortcuts: [
      { name: "Request a free consultation", short_name: "Free consult", url: "/consult" },
      { name: "Call April’s team", short_name: "Call", url: "/contact" },
      { name: "Services", short_name: "Services", url: "/services" },
      { name: "Interim management", short_name: "Interim", url: "/services/interim-management" },
    ],
    icons: [
      { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/pwa/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/pwa/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
