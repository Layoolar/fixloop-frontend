import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { OG_PAGES } from "@/lib/og-pages";
import { PRODUCT } from "@/lib/product";

// One 1200×630 social image per public page, made at build time in the same colours as the site.

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(OG_PAGES).map((page) => ({ page }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const og = OG_PAGES[page];
  if (!og) notFound();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffffff", color: "#0b0f1a", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 700 }}>
          <svg width="60" height="60" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="9" fill="#1240e0" />
            <path
              d="M16 7.5c-5 0-9 3.5-9 8 0 2.3 1 4.3 2.7 5.8L9 25l4.3-1.8c.9.2 1.8.3 2.7.3 5 0 9-3.5 9-8"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="23.2" cy="10.3" r="2.6" fill="#ff6a3d" />
          </svg>
          {PRODUCT.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 32, color: "#1240e0", fontWeight: 600 }}>{og.kicker}</div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1000 }}>{og.title}</div>
        </div>
        <div style={{ display: "flex", height: 14, width: 180, borderRadius: 7, background: "#ff6a3d" }} />
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
