import Link from "next/link";
import { CtaBand, darkButton, Faq, faqSchema, focus, h2, lightButton, PublicPage, SOLUTIONS, textLink, wrap } from "@/components/site";
import { mono } from "@/lib/fonts";
import { PRODUCT } from "@/lib/product";
import { absolute, ORG_ID, pageMetadata, SITE_URL } from "@/lib/seo";

// Public landing page. Every claim must match docs/security and docs/data-flow (src/content/docs.tsx).

const N = PRODUCT.name;
const DESCRIPTION = `AI support agent for WhatsApp, Telegram and Slack. Answers from your website in minutes, finds the cause of bugs in your GitHub, and you approve every reply.`;

export const metadata = pageMetadata({ title: `AI support agent for WhatsApp, Telegram and Slack | ${N}`, description: DESCRIPTION, path: "/", og: "home" });

const CHANNELS = ["WhatsApp", "Telegram", "Slack", "Zendesk", "Intercom", "Freshdesk", "HubSpot", "WooCommerce"];

const STEPS = [
  { title: "A message comes in", text: `${N} sorts it and suggests an answer from your website and files in seconds.` },
  { title: "It investigates", text: "For account questions and bugs, a job in your own GitHub reads your code and queries your database, read-only." },
  { title: "You get a draft", text: "The cause, the evidence and a reply. For a bug, click Create fix to get a pull request." },
  { title: "A person approves", text: `Your team sends the reply and merges the fix. ${N} never merges or deploys.` },
];

const LEVELS = [
  {
    title: "Start in about 5 minutes",
    text: "Connect WhatsApp, Telegram or Slack and add your website or files. Suggested answers start right away. No GitHub, no developer, no AI key.",
  },
  {
    title: "Go deeper when you're ready",
    text: "Connect your app's code to answer questions about orders and accounts and to fix bugs. Send your developer one link and they finish it in a few minutes.",
  },
];

const NOT_RECEIVED = ["Your source code", "Your database password (Connect Supabase passes it once, never stored)", "Your own Claude key or token", "Database rows, unless you turn sharing on"];
const RECEIVED = [
  "The support messages",
  "The diagnosis, evidence summary and draft reply",
  "The text of each SQL query and its row count",
  "File names, line counts and the pull request link",
  "From a connected WooCommerce shop: products, the pages you choose, and the order a customer asks about",
];

const FAQ = [
  { q: "Can it message my customers by itself?", a: "A person approves every answer. You can also turn on a short “we got your message” note." },
  { q: "Can it change my database?", a: "You give it a read-only Postgres user. Jobs that write code never get the database connection." },
  { q: "What do I need to start?", a: "Only a channel your customers use. Add your website or files and suggested answers arrive in about 5 minutes. No GitHub and no Claude key needed to start." },
  { q: "Do I need a developer?", a: "Not to start. To answer questions about orders and accounts, and to fix bugs, connect your app's code: send your developer a link and they finish it in a few minutes. On WooCommerce, one plugin answers order questions without a developer." },
  { q: "How much does it cost?", a: `${N} is free during early access. Investigations run in your own GitHub Actions and use Claude on your own Anthropic account, with a trial of ours to start.` },
];

const schema = [
  { "@type": "WebSite", "@id": absolute("/#website"), name: N, url: SITE_URL, publisher: { "@id": ORG_ID } },
  {
    "@type": "SoftwareApplication",
    "@id": absolute("/#product"),
    name: N,
    url: SITE_URL,
    description: DESCRIPTION,
    image: absolute("/og/home"),
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    publisher: { "@id": ORG_ID },
    offers: { "@type": "Offer", name: "Early access", price: "0", priceCurrency: "USD", url: absolute("/pricing") },
  },
  faqSchema(FAQ),
];

function DataCard({ title, items, dark = false }: { title: string; items: string[]; dark?: boolean }) {
  return (
    <div className={`rounded-[14px] p-7 sm:p-9 ${dark ? "bg-[#1e4a3b]" : "bg-white text-[#0f2e24]"}`}>
      <h3 className="mb-3.5 text-2xl font-semibold">{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item} className={`border-t py-3 ${dark ? "border-[#3b6b59]" : "border-[#cfe0d7]"}`}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ExampleIssue() {
  return (
    <figure className="flex min-w-0 flex-col gap-4 rounded-2xl bg-white p-5 text-base leading-snug sm:p-6">
      <figcaption className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-[15px]">
        <span className="font-semibold">Payout stuck as pending</span>
        <span className="text-[#4a655a]">Example issue, from WhatsApp</span>
      </figcaption>
      <p className="max-w-[88%] self-start rounded-xl rounded-bl-[3px] bg-[#edf4f0] px-4 py-3">
        Hi, my payout has shown “pending” since this morning. Is something wrong?
      </p>
      <div className={`${mono.className} rounded-[10px] bg-[#0f2e24] px-4 py-4 text-sm leading-relaxed text-[#ddf0e6] wrap-anywhere`}>
        <p>read src/payouts/webhook.ts</p>
        <p>query payouts, 1 row, read-only</p>
        <p className="text-[#ffb48a]">cause: retry skips “processing” payouts</p>
      </div>
      <div className="flex flex-col gap-3.5 rounded-xl border-2 border-[#ff8a4c] p-4">
        <p className="font-semibold">Draft reply, waiting for you</p>
        <p>Your money is safe. The payout went through at the bank, but our status didn&apos;t update. We&apos;re correcting it now.</p>
        {/* A picture of the app, so these are not real buttons. */}
        <div className="flex flex-wrap gap-2.5 font-semibold" aria-hidden="true">
          <span className="rounded-lg bg-[#ff8a4c] px-4 py-2.5">Approve &amp; send</span>
          <span className="rounded-lg bg-[#edf4f0] px-4 py-2.5">Create fix</span>
        </div>
      </div>
    </figure>
  );
}

export default function LandingPage() {
  const hero = (
    <div className={`${wrap} grid items-center gap-x-16 gap-y-12 pt-10 pb-20 lg:grid-cols-2 lg:pt-18 lg:pb-24`}>
      <div>
        <h1 className="text-balance text-[clamp(2.375rem,4.6vw,3.875rem)] font-semibold leading-[1.04] tracking-[-0.035em]">
          AI support that answers your customers and finds what broke
        </h1>
        <p className="mt-6 max-w-[520px] text-xl leading-normal">
          {N} answers customers on WhatsApp, Telegram and Slack from your website and files. Connect your app&apos;s code and it also finds the cause of account and bug
          issues, and opens a fix. A person approves every reply.
        </p>
        <div className="mt-8 flex flex-wrap gap-3.5">
          <Link href="/signup" className={darkButton}>
            Sign up free
          </Link>
          <Link href="#how" className={lightButton}>
            See how it works
          </Link>
        </div>
        <p className="mt-4 text-base text-[#2f4d41]">Free during early access. No card needed.</p>
      </div>
      <ExampleIssue />
    </div>
  );

  return (
    <PublicPage hero={hero} schema={schema}>
      <section aria-labelledby="channels" className={`${wrap} flex flex-col gap-3 pt-16`}>
        <h2 id="channels" className="text-xl font-medium">
          Works where your customers already write
        </h2>
        <ul className="flex flex-wrap gap-x-9 gap-y-2 text-[22px] font-semibold">
          {CHANNELS.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>

      <section className={`${wrap} grid gap-5 pt-16 md:grid-cols-2`}>
        {LEVELS.map((l, i) => (
          <div key={l.title} className={`rounded-[14px] p-7 sm:p-9 ${i === 0 ? "bg-[#ddf0e6]" : "bg-[#edf4f0]"}`}>
            <h2 className="mb-2.5 text-[26px] leading-tight font-semibold">{l.title}</h2>
            <p>{l.text}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="shops" className={`${wrap} pt-16`}>
        <div className="grid items-center gap-x-16 gap-y-8 rounded-[14px] bg-[#ddf0e6] p-7 sm:p-9 lg:grid-cols-2 lg:p-14">
          <div>
            <h2 id="shops" className="text-balance text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em]">
              Run a WooCommerce shop? Answer “where is my order?” with the real status
            </h2>
            <p className="mt-4 max-w-[520px]">
              Install one plugin. {N} answers from your orders, products and pages, and puts a chat box on your shop. No developer needed.
            </p>
            <Link href="/for/woocommerce" className={`mt-6 ${darkButton}`}>
              See how it works for shops
            </Link>
          </div>
          <figure className="flex min-w-0 flex-col gap-3 rounded-2xl bg-white p-5 text-base leading-snug sm:p-6">
            <figcaption className="text-[15px] text-[#4a655a]">Example chat on a shop</figcaption>
            <p className="max-w-[88%] self-end rounded-xl rounded-br-[3px] bg-[#0f2e24] px-4 py-3 text-white">Where is order 1042? My email is ada@example.com</p>
            <p className="max-w-[88%] self-start rounded-xl rounded-bl-[3px] bg-[#edf4f0] px-4 py-3">
              Hi Ada, your two blue mugs shipped on Tuesday with DHL. You can follow the parcel with the tracking link.
            </p>
            <p className="text-[15px] text-[#4a655a]">The email matched the order, and a person approved the reply.</p>
          </figure>
        </div>
      </section>

      <section id="how" className={`${wrap} py-20 lg:py-28`}>
        <h2 className={`${h2} mb-12 max-w-[720px]`}>From a message to an answer, or a fix</h2>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className={`rounded-[14px] p-7 ${i === STEPS.length - 1 ? "bg-[#ff8a4c]" : "bg-[#edf4f0]"}`}>
              <h3 className="mb-2.5 text-[22px] leading-tight font-semibold">
                {i + 1}. {s.title}
              </h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="your-data" className="bg-[#0f2e24] text-white">
        <div className={`${wrap} py-20 lg:py-28`}>
          <h2 className="max-w-[820px] text-balance text-[clamp(2.125rem,4.6vw,3.625rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
            Deep answers run in your own GitHub
          </h2>
          <p className="mt-5 max-w-[640px] text-xl leading-normal text-[#ddf0e6]">
            Our GitHub App has no permission to read code. Investigations run on your runner (the temporary machine GitHub starts for a job), and only the result comes
            back to us.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <DataCard title="We never receive" items={NOT_RECEIVED} />
            <DataCard title="We do receive" items={RECEIVED} dark />
          </div>
          <p className="mt-8 max-w-[760px] text-[#ddf0e6]">
            During a job, the code and rows it needs go from your runner to Anthropic under your own account. The Action that runs is open source, so you can check
            every step.{" "}
            <Link href="/security" className={`font-semibold text-white underline underline-offset-4 ${focus}`}>
              How we keep it safe
            </Link>
          </p>
        </div>
      </section>

      <section className={`${wrap} py-20 lg:py-28`}>
        <h2 className={`${h2} max-w-[720px]`}>Made for how you support customers</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SOLUTIONS.map((s) => (
            <li key={s.href}>
              <Link href={s.href} className={`flex h-full items-center justify-between rounded-[14px] bg-[#edf4f0] p-7 text-[22px] font-semibold hover:bg-[#ddf0e6] ${focus}`}>
                {s.label}
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="pricing" className={`${wrap} grid items-start gap-x-18 gap-y-10 pb-20 md:grid-cols-2 lg:pb-28`}>
        <div>
          <h2 className={h2}>Pricing</h2>
          <p className="mt-4 max-w-[440px] text-[#2f4d41]">
            Investigations run in your own GitHub Actions and use Claude on your own Anthropic account, so that usage is billed to you directly, with no markup from us.
          </p>
        </div>
        <div className="flex flex-col items-start gap-4 rounded-[14px] bg-[#edf4f0] p-7 sm:p-9">
          <h3 className="text-[22px] font-semibold">Early access</h3>
          <p className="text-[clamp(2rem,4vw,2.75rem)] leading-tight font-semibold tracking-[-0.03em]">Free</p>
          <p className="text-[#2f4d41]">Everything in {N}, with a trial of our Claude so you can start without a key.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/signup" className={darkButton}>
              Sign up free
            </Link>
            <Link href="/pricing" className={textLink}>
              Pricing details
            </Link>
          </div>
        </div>
      </section>

      <Faq faq={FAQ} />
      <CtaBand />
    </PublicPage>
  );
}
