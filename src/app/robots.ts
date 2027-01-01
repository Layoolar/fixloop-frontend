import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";

// Signed-in pages carry a noindex tag instead of a rule here: crawlers must fetch a page to see that tag.
export default function robots(): MetadataRoute.Robots {
  // Vercel preview and branch links (VERCEL_ENV "preview") stay out of search; only production is crawled.
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: absolute("/sitemap.xml") };
}
