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
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ddf0e6", color: "#0f2e24", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 700 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "#0f2e24", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 18, height: 18, borderRadius: 9, background: "#ff8a4c" }} />
          </div>
          {PRODUCT.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 32, color: "#0b6b47", fontWeight: 600 }}>{og.kicker}</div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1000 }}>{og.title}</div>
        </div>
        <div style={{ display: "flex", height: 14, width: 180, borderRadius: 7, background: "#ff8a4c" }} />
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
