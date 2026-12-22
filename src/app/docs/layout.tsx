import Link from "next/link";
import type { ReactNode } from "react";
import { DOCS } from "@/content/docs";
import { PRODUCT } from "@/lib/product";

export const metadata = { title: `${PRODUCT.name} docs` };

/** Public docs: no sign-in needed. */
export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-6 py-3 text-sm">
          <Link href="/docs" className="font-semibold">
            {PRODUCT.name} docs
          </Link>
          <Link href="/overview" className="ml-auto text-zinc-500 hover:text-zinc-900">
            Open the app →
          </Link>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-5xl flex-1 gap-8 px-6 py-8">
        <nav className="hidden w-52 shrink-0 md:block">
          <ul className="flex flex-col gap-1 text-sm">
            {DOCS.map((d) => (
              <li key={d.slug}>
                <Link href={`/docs/${d.slug}`} className="block rounded px-2 py-1 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900">
                  {d.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
