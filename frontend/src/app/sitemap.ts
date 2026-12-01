import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/server/config";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about", "/privacy-policy", "/terms", "/donation-policy"].map((p) => ({ url: `${siteUrl()}${p}` }));
}
