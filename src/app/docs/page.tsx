import Link from "next/link";
import { DOC_SECTIONS } from "@/content/docs";
import { PRODUCT } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: `Docs: setup, channels and security | ${PRODUCT.name}`,
  description: `How to set up ${PRODUCT.name}: start answering on WhatsApp, Telegram or Slack without code, then connect GitHub and your database, and see where your data goes.`,
  path: "/docs",
});

export default function DocsIndex() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Documentation</h1>
      <p className="text-sm text-zinc-600">
        New here? Read <Link href="/docs/getting-started" className="text-blue-700 hover:underline">Getting started</Link>. You can start answering customers without any code.
      </p>
      {DOC_SECTIONS.map((s) => (
        <section key={s.title ?? "other"} className="mt-2 flex flex-col gap-3">
          {s.title && <h2 className="text-base font-semibold">{s.title}</h2>}
          <ul className="grid gap-3 sm:grid-cols-2">
            {s.docs.map((d) => (
              <li key={d.slug}>
                <Link href={`/docs/${d.slug}`} className="block h-full rounded-lg border border-zinc-200 bg-white p-4 hover:border-zinc-400">
                  <p className="font-medium">{d.title}</p>
                  <p className="mt-1 text-sm text-zinc-500">{d.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
