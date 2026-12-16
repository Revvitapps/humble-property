import type { MetadataRoute } from "next";
import { services } from "@/data/services";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/services", "/consult", "/software", "/team", "/contact", "/service-area", ...services.map((s) => `/services/${s.slug}`), "/privacy", "/accessibility"];
  return paths.map((p) => ({ url: siteUrl + p, changeFrequency: "monthly", priority: p === "/" ? 1 : p.startsWith("/services") || p === "/consult" ? 0.8 : 0.5 }));
}
