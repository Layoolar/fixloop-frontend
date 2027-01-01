import type { MetadataRoute } from "next";
import { DOCS, DRAFT_DOCS } from "@/content/docs";
import { absolute } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const docs = DOCS.filter((d) => !DRAFT_DOCS.includes(d.slug)).map((d) => `/docs/${d.slug}`);
  return ["/", "/signup", "/docs", ...docs].map((path) => ({ url: absolute(path) }));
}
