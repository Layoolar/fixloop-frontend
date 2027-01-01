import type { Metadata } from "next";
import { PRODUCT } from "./product";

/** Public address. Canonical links, the sitemap and social previews use it. */
export const SITE_URL = "https://chattaloop.com";

export const COMPANY = { name: "VaultTec Limited", url: "https://vaulttec.site" } as const;

export const absolute = (path: string) => new URL(path, SITE_URL).href;

const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: `${PRODUCT.name}: support issues, investigated inside your own GitHub` };

/** Title, description, canonical link and social cards for one page. */
export function pageMetadata({ title, description, path, index = true }: { title: string; description: string; path: string; index?: boolean }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: PRODUCT.name, title, description, url: path, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE] },
    ...(!index && { robots: { index: false, follow: true } }),
  };
}
