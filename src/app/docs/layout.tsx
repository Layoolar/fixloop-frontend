import { DocLink } from "@/components/DocLink";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/site";
import { DOC_SECTIONS } from "@/content/docs";

function DocLinks() {
  return (
    <div className="flex flex-col gap-6">
      {DOC_SECTIONS.map((s) => (
        <div key={s.title ?? "other"}>
          {s.title && <p className="px-2.5 pb-1.5 text-sm font-semibold text-ink">{s.title}</p>}
          <ul className="flex flex-col gap-0.5 border-l border-line">
            {s.docs.map((d) => (
              <li key={d.slug}>
                <DocLink href={`/docs/${d.slug}`}>{d.title}</DocLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Public docs: no sign-in needed. */
export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white text-ink">
      <div className="border-b border-line">
        <SiteHeader />
      </div>
      <div className="mx-auto flex w-full max-w-[1240px] flex-1 gap-12 px-6 py-10">
        <nav aria-label="Docs" className="hidden w-60 shrink-0 md:block">
          <div className="sticky top-6 max-h-[calc(100dvh-3rem)] overflow-y-auto pb-6">
            <DocLinks />
          </div>
        </nav>
        <main className="min-w-0 max-w-[760px] flex-1">
          <details className="mb-6 rounded-xl border border-line bg-white p-4 shadow-card md:hidden">
            <summary className="text-[15px] font-medium">All docs pages</summary>
            <div className="mt-4">
              <DocLinks />
            </div>
          </details>
          {children}
        </main>
      </div>
      <div className="text-[17px] leading-[1.6]">
        <SiteFooter />
      </div>
    </div>
  );
}
