import Link from "next/link";
import { Blocks, breadcrumbSchema, CtaBand, darkButton, Faq, faqSchema, PageHero, PublicPage, Related, wrap } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { absolute, ORG_ID, pageMetadata } from "@/lib/seo";

const N = PRODUCT.name;
const crumbs = [{ name: "Pricing", path: "/pricing" }];

export const metadata = pageMetadata({
  title: `Pricing: free during early access | ${N}`,
  description: `${N} is free during early access: every channel, suggested answers from your website and files, investigations in your GitHub and fix pull requests. No card needed.`,
  path: "/pricing",
  og: "pricing",
});

const INCLUDED = [
  "WhatsApp, Telegram, Slack, Zendesk, Intercom, Freshdesk and HubSpot",
  "Suggested answers from your website, files and FAQs, with our AI (no key needed)",
  "Investigations in your own GitHub: code and read-only database",
  "Fix pull requests when it's a bug",
  "Team approvals in the app, Slack or a Telegram team group",
  "Clients, people directory, issue trackers and log search",
  "A trial of our Claude, so you can investigate before adding your own key",
];

const FAQ = [
  { q: "Is it really free?", a: `Yes. ${N} is free while it is in early access, and signing up needs no card.` },
  {
    q: "What do I pay other companies?",
    a: "Investigations and fixes run in your own GitHub Actions and use Claude on your own Anthropic account, so GitHub and Anthropic bill that usage to you directly. We add no markup.",
  },
  { q: "Can I start without an Anthropic key?", a: "Yes. Suggested answers use our AI. For investigations you can use our trial Claude first, then add your own key whenever you like." },
  { q: "What happens when early access ends?", a: "We'll tell you before paid plans start. Nothing is charged automatically, because we never asked for a card." },
];

const schema = [
  breadcrumbSchema(crumbs),
  {
    "@type": "Offer",
    name: `${N} early access`,
    price: "0",
    priceCurrency: "USD",
    url: absolute("/pricing"),
    seller: { "@id": ORG_ID },
  },
  faqSchema(FAQ),
];

export default function PricingPage() {
  return (
    <PublicPage
      schema={schema}
      hero={<PageHero crumbs={crumbs} title="Free during early access" intro={<p>Everything in {N}, free while we&apos;re in early access. No card needed.</p>} cta={false} />}
    >
      <section className={`${wrap} grid items-start gap-x-18 gap-y-10 py-16 md:grid-cols-2 lg:py-24`}>
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-white p-8 shadow-lift sm:p-10">
          <h2 className="text-[26px] font-semibold">Early access</h2>
          <p className="text-[clamp(2.5rem,5vw,3.5rem)] leading-tight font-semibold tracking-[-0.03em]">Free</p>
          <p className="text-zinc-600">For every team, while {N} is in early access.</p>
          <Link href="/signup" className={darkButton}>
            Sign up free
          </Link>
        </div>
        <div>
          <h2 className="text-[26px] font-semibold">What&apos;s included</h2>
          <ul className="mt-4">
            {INCLUDED.map((i) => (
              <li key={i} className="border-t border-line py-3">
                {i}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Blocks
        title="What you pay others"
        intro={<p>Deep answers run on your own accounts. That keeps your code and data with you, and you pay those companies directly.</p>}
        blocks={[
          { title: "GitHub Actions", text: "Investigations and fixes run as jobs in your repository. GitHub includes free minutes every month; beyond them, GitHub bills you." },
          { title: "Claude (Anthropic)", text: "Jobs use Claude on your Anthropic account. Start with our trial Claude, then add your own key." },
          { title: "Nothing else", text: "Channels, suggested answers and approvals cost nothing extra during early access." },
        ]}
      />
      <Faq faq={FAQ} />
      <Related
        links={[
          { href: "/security", label: "Security" },
          { href: "/docs/getting-started", label: "Getting started" },
          { href: "/contact", label: "Contact us" },
        ]}
      />
      <CtaBand />
    </PublicPage>
  );
}
