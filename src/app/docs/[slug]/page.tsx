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
  "flex flex-col gap-3 text-sm leading-relaxed text-zinc-700 " +
  "[&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-zinc-900 " +
  "[&_h3]:mt-3 [&_h3]:font-semibold [&_h3]:text-zinc-900 " +
  "[&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 " +
  "[&_a]:text-blue-700 [&_a:hover]:underline " +
  "[&_code]:rounded [&_code]:bg-zinc-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.8rem] [&_pre_code]:bg-transparent " +
  "[&_dt]:mt-3 [&_dt]:font-semibold [&_dt]:text-zinc-900 [&_dd]:mt-0.5";

export default async function DocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = DOCS.findIndex((d) => d.slug === slug);
  if (i < 0) notFound();
  const doc = DOCS[i]!;
  const next = DOCS[i + 1];
  return (
    <article className="flex flex-col gap-4">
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
        <h1 className="text-2xl font-semibold">{doc.title}</h1>
        <p className="mt-1 text-sm text-zinc-500">{doc.summary}</p>
      </div>
      <div className={prose}>{doc.body}</div>
      {next && (
        <Link href={`/docs/${next.slug}`} className="mt-6 self-end text-sm font-medium text-blue-700 hover:underline">
          Next: {next.title} →
        </Link>
      )}
    </article>
  );
}
