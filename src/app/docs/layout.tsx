import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site";
import { DOC_SECTIONS } from "@/content/docs";
import { sans } from "@/lib/fonts";
import { PRODUCT } from "@/lib/product";

function DocLinks() {
  return (
    <div className="flex flex-col gap-5">
      {DOC_SECTIONS.map((s) => (
        <div key={s.title ?? "other"}>
          {s.title && <p className="px-2 pb-1 text-xs font-semibold text-zinc-900">{s.title}</p>}
          <ul className="flex flex-col gap-0.5 text-sm">
            {s.docs.map((d) => (
              <li key={d.slug}>
                <Link href={`/docs/${d.slug}`} className="block rounded px-2 py-1 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900">
                  {d.title}
                </Link>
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
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-6 py-3 text-sm">
          <Link href="/" className="font-semibold">
            {PRODUCT.name}
          </Link>
          <Link href="/docs" className="text-zinc-600 hover:text-zinc-900">
            Docs
          </Link>
          <Link href="/overview" className="ml-auto text-zinc-500 hover:text-zinc-900">
            Open the app →
          </Link>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-5xl flex-1 gap-8 px-6 py-8">
        <nav aria-label="Docs" className="hidden w-52 shrink-0 md:block">
          <DocLinks />
        </nav>
        <main className="min-w-0 flex-1">
          <details className="mb-6 rounded-lg border border-zinc-200 bg-white p-3 md:hidden">
            <summary className="cursor-pointer text-sm font-medium">All pages</summary>
            <div className="mt-3">
              <DocLinks />
            </div>
          </details>
          {children}
        </main>
      </div>
      <div className={`${sans.className} text-lg leading-[1.55] text-[#0f2e24]`}>
        <SiteFooter />
      </div>
    </div>
  );
}
