import Link from "next/link";
import { notFound } from "next/navigation";
import { DOCS, DRAFT_DOCS } from "@/content/docs";
import { JsonLd } from "@/components/JsonLd";
import { PRODUCT } from "@/lib/product";
import { breadcrumbSchema } from "@/components/site";
import { absolute, ORG_ID, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return DOCS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = DOCS.find((d) => d.slug === slug);
  if (!doc) return { title: `${PRODUCT.name} docs` };
  return pageMetadata({
    title: `${doc.title} | ${PRODUCT.name} docs`,
    description: `${doc.summary} From the ${PRODUCT.name} docs: the AI support agent for WhatsApp, Telegram and Slack.`,
    path: `/docs/${doc.slug}`,
    index: !DRAFT_DOCS.includes(doc.slug),
  });
}

// Typography for the doc bodies, without a plugin.
const prose =
  "flex flex-col gap-4 text-[16px] leading-[1.7] text-zinc-700 " +
  "[&_h2]:mt-6 [&_h2]:text-[22px] [&_h2]:leading-tight [&_h2]:font-semibold [&_h2]:text-ink " +
  "[&_h3]:mt-3 [&_h3]:text-[17px] [&_h3]:font-semibold [&_h3]:text-ink " +
  "[&_strong]:text-ink [&_pre]:rounded-xl " +
  "[&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 " +
  "[&_a]:font-medium [&_a]:text-brand [&_a]:underline [&_a]:decoration-brand/30 [&_a]:underline-offset-4 [&_a:hover]:decoration-brand " +
  "[&_code]:rounded [&_code]:bg-zinc-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.85em] [&_pre_code]:bg-transparent " +
  "[&_dt]:mt-3 [&_dt]:font-semibold [&_dt]:text-ink [&_dd]:mt-0.5";

export default async function DocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = DOCS.findIndex((d) => d.slug === slug);
  if (i < 0) notFound();
  const doc = DOCS[i]!;
  const next = DOCS[i + 1];
  return (
    <article className="flex flex-col gap-6">
      <JsonLd
        data={{
          "@graph": [
            breadcrumbSchema([
              { name: "Docs", path: "/docs" },
              { name: doc.title, path: `/docs/${doc.slug}` },
            ]),
            {
              "@type": "TechArticle",
              headline: doc.title,
              description: doc.summary,
              url: absolute(`/docs/${doc.slug}`),
              inLanguage: "en",
              publisher: { "@id": ORG_ID },
              about: { "@type": "SoftwareApplication", name: PRODUCT.name },
            },
          ],
        }}
      />
      <div>
        <p className="mb-3 text-sm font-medium text-brand">
          <Link href="/docs" className="hover:underline">
            Docs
          </Link>
        </p>
        <h1 className="text-[clamp(2rem,3.4vw,2.5rem)] leading-[1.08] font-semibold tracking-[-0.03em]">{doc.title}</h1>
        <p className="mt-3 text-lg text-zinc-600">{doc.summary}</p>
      </div>
      <div className={prose}>{doc.body}</div>
      {next && (
        <Link href={`/docs/${next.slug}`} className="group mt-8 flex flex-col items-end self-end rounded-xl border border-line px-5 py-4 text-right shadow-card transition hover:border-brand-line hover:shadow-lift">
          <span className="text-sm text-zinc-500">Next</span>
          <span className="font-display text-lg font-semibold text-ink group-hover:text-brand">{next.title} →</span>
        </Link>
      )}
    </article>
  );
}
