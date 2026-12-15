import type { MetadataRoute } from "next";
import { indexingEnabled, siteUrl } from "@/lib/site";

// Closed to every crawler until SITE_INDEXING=on (the launch switch).
export default function robots(): MetadataRoute.Robots {
  if (!indexingEnabled()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/audit"] }],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
