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
    <div className="flex flex-col gap-5">
      <h1 className="text-[clamp(2rem,3.4vw,2.5rem)] leading-[1.08] font-semibold tracking-[-0.03em]">Documentation</h1>
      <p className="text-lg text-zinc-600">
        New here? Read <Link href="/docs/getting-started" className="font-medium text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand">Getting started</Link>. You can start answering customers without any code.
      </p>
      {DOC_SECTIONS.map((s) => (
        <section key={s.title ?? "other"} className="mt-4 flex flex-col gap-3">
          {s.title && <h2 className="text-xl font-semibold">{s.title}</h2>}
          <ul className="grid gap-3 sm:grid-cols-2">
            {s.docs.map((d) => (
              <li key={d.slug}>
                <Link href={`/docs/${d.slug}`} className="block h-full rounded-xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-px hover:border-brand-line hover:shadow-lift">
                  <p className="font-display text-[17px] font-semibold">{d.title}</p>
                  <p className="mt-1 text-[15px] text-zinc-600">{d.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
