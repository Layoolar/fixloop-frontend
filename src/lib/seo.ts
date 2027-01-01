import type { Metadata } from "next";
import { PRODUCT } from "./product";
import { SOCIALS } from "./social";

/** Public address. Canonical links, the sitemap and social previews use it. */
export const SITE_URL = "https://chattaloop.com";

export const COMPANY = { name: "VaultTec Limited", url: "https://vaulttec.site", country: "Nigeria" } as const;

export const SUPPORT_EMAIL = "support@chattaloop.com";

export const absolute = (path: string) => new URL(path, SITE_URL).href;

const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: `${PRODUCT.name}: AI support agent that answers customers and finds what broke` };

/**
 * Title, description, canonical link and social cards for one page.
 * `og` names a generated social image (src/app/og/[page]/route.tsx); without it the shared og.png is used.
 */
export function pageMetadata({ title, description, path, index = true, og }: { title: string; description: string; path: string; index?: boolean; og?: string }): Metadata {
  const image = og ? { url: `/og/${og}`, width: 1200, height: 630, alt: title } : OG_IMAGE;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: PRODUCT.name, title, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    ...(!index && { robots: { index: false, follow: true } }),
  };
}

export const ORG_ID = absolute("/#organization");

/** The company behind the product, for structured data on every public page. */
export const ORGANIZATION = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: COMPANY.name,
  url: COMPANY.url,
  logo: absolute("/icon.svg"),
  email: SUPPORT_EMAIL,
  brand: { "@type": "Brand", name: PRODUCT.name },
  ...(SOCIALS.length > 0 && { sameAs: SOCIALS.map((s) => s.url) }),
  contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: SUPPORT_EMAIL },
};
