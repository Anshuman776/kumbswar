import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/server/config";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/gallery", "/about", "/members", "/contact", "/register", "/donate", "/privacy-policy", "/terms", "/donation-policy"].map((p) => ({ url: `${siteUrl()}${p}` }));
}
