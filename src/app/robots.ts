import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";

// Signed-in pages carry a noindex tag instead of a rule here: crawlers must fetch a page to see that tag.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: absolute("/sitemap.xml") };
}
