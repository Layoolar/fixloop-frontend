import type { MetadataRoute } from "next";
import { DOCS, DRAFT_DOCS } from "@/content/docs";
import { absolute } from "@/lib/seo";

// Public, finished pages only. Drafts (privacy, terms) stay out until they're ready.
// Update LAST_CHANGED when the public pages change in a meaningful way.
const LAST_CHANGED = new Date("2027-01-01");

const PAGES: Array<{ path: string; priority: number }> = [
  { path: "/", priority: 1 },
  { path: "/pricing", priority: 0.8 },
  { path: "/whatsapp", priority: 0.8 },
  { path: "/telegram", priority: 0.8 },
  { path: "/slack", priority: 0.8 },
  { path: "/for/saas", priority: 0.8 },
  { path: "/for/agencies", priority: 0.8 },
  { path: "/for/woocommerce", priority: 0.8 },
  { path: "/security", priority: 0.7 },
  { path: "/about", priority: 0.5 },
  { path: "/contact", priority: 0.5 },
  { path: "/signup", priority: 0.6 },
  { path: "/docs", priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const docs = DOCS.filter((d) => !DRAFT_DOCS.includes(d.slug)).map((d) => ({ path: `/docs/${d.slug}`, priority: 0.5 }));
  return [...PAGES, ...docs].map((p) => ({ url: absolute(p.path), lastModified: LAST_CHANGED, priority: p.priority }));
}
