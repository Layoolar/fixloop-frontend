import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PRODUCT } from "@/lib/product";
import { absolute, COMPANY, pageMetadata, SITE_URL } from "@/lib/seo";

// Public landing page. Every claim must match docs/security and docs/data-flow (src/content/docs.tsx).

const sans = Instrument_Sans({ subsets: ["latin"] });
const mono = JetBrains_Mono({ subsets: ["latin"], preload: false });

const N = PRODUCT.name;
const DESCRIPTION = `${N} is an AI support agent for software teams. It investigates issues in your own GitHub Actions, drafts replies you approve, and opens fix PRs.`;

export const metadata = pageMetadata({ title: `${N}: AI support agent that runs in your GitHub`, description: DESCRIPTION, path: "/" });

const CHANNELS = ["Slack", "Telegram", "WhatsApp", "Zendesk", "Intercom", "Freshdesk", "HubSpot"];

const STEPS = [
  { title: "An issue comes in", text: `${N} sorts it and answers common questions from your website and files in seconds.` },
  { title: "It investigates", text: "A job in your GitHub Actions reads your code and queries your database, read-only." },
  { title: "You get a draft", text: "The cause, the evidence and a reply. For a bug, click Create fix to get a pull request." },
  { title: "A person approves", text: `Your team sends the reply and merges the fix. ${N} never merges or deploys.` },
];

const NOT_RECEIVED = ["Your source code", "Your database password (Connect Supabase passes it once, never stored)", "Your own Claude key or token", "Database rows, unless you turn sharing on"];
const RECEIVED = [
  "The support messages",
  "The diagnosis, evidence summary and draft reply",
  "The text of each SQL query and its row count",
  "File names, line counts and the pull request link",
];

// Placeholder until pricing is decided.
const PLAN = { name: "[PLAN NAME]", price: "[YOUR PRICE]", includes: "[WHAT THE PLAN INCLUDES]" };

const FAQ = [
  { q: "Can it message my customers by itself?", a: "A person approves every answer. You can also turn on a short “we got your message” note." },
  { q: "Can it change my database?", a: "You give it a read-only Postgres user. Jobs that write code never get the database connection." },
  { q: "What do I need to start?", a: "Only a channel your customers use. Add your website or files and suggested answers arrive in about 5 minutes. No GitHub and no Claude key needed to start." },
  { q: "Do I need a developer?", a: "Not to start. To answer questions about orders and accounts, and to fix bugs, connect your app's code: send your developer a link and they finish it in a few minutes." },
];

const schema = {
  "@graph": [
    { "@type": "Organization", "@id": `${COMPANY.url}/#organization`, name: COMPANY.name, url: COMPANY.url },
    { "@type": "WebSite", "@id": absolute("/#website"), name: N, url: SITE_URL, publisher: { "@id": `${COMPANY.url}/#organization` } },
    {
      "@type": ["SoftwareApplication", "Product"],
      "@id": absolute("/#product"),
      name: N,
      url: SITE_URL,
      description: DESCRIPTION,
      image: absolute("/og.png"),
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      brand: { "@type": "Brand", name: N },
      manufacturer: { "@id": `${COMPANY.url}/#organization` },
    },
  ],
};

const wrap = "mx-auto w-full max-w-[1200px] px-6";
const h2 = "text-balance text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em]";
const focus = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#ff8a4c]";
const darkButton = `inline-block rounded-lg bg-[#0f2e24] px-6 py-3.5 font-semibold text-white hover:bg-[#1e4a3b] ${focus}`;

function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`py-2.5 hover:underline hover:underline-offset-4 ${focus}`}>
      {children}
    </Link>
  );
}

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
  return (
    <div className={`${sans.className} bg-white text-lg leading-[1.55] text-[#0f2e24]`}>
      <JsonLd data={schema} />

      <div className="bg-[#ddf0e6]">
        <header className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-4`}>
          <Link href="/" className={`py-1.5 text-[23px] font-bold tracking-[-0.02em] ${focus}`}>
            {N}
          </Link>
          <nav aria-label="Main" className="flex flex-wrap items-center gap-x-5 text-base font-medium sm:gap-x-6">
            <NavLink href="#how">How it works</NavLink>
            <NavLink href="#your-data">Your data</NavLink>
            <NavLink href="#pricing">Pricing</NavLink>
            <NavLink href="/docs">Docs</NavLink>
            {/* /overview opens the app when signed in and sends everyone else to /login. */}
            <NavLink href="/overview">Log in</NavLink>
            <Link href="/signup" className={`rounded-lg bg-[#0f2e24] px-4 py-2.5 font-semibold text-white hover:bg-[#1e4a3b] ${focus}`}>
              Sign up
            </Link>
          </nav>
        </header>

        <div className={`${wrap} grid items-center gap-x-16 gap-y-12 pt-10 pb-20 lg:grid-cols-2 lg:pt-18 lg:pb-24`}>
          <div>
            <h1 className="text-balance text-[clamp(2.375rem,4.6vw,3.875rem)] font-semibold leading-[1.04] tracking-[-0.035em]">
              Support issues, investigated inside your own GitHub
            </h1>
            <p className="mt-6 max-w-[520px] text-xl leading-normal">
              {N} is an AI support agent for software teams. It finds the cause of a customer&apos;s issue, drafts the reply, and opens a pull request when it&apos;s a
              bug. A person approves every reply.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link href="/signup" className={darkButton}>
                Sign up
              </Link>
              <Link href="/docs" className={`inline-block rounded-lg bg-white px-6 py-3.5 font-semibold hover:bg-[#edf4f0] ${focus}`}>
                Read the docs
              </Link>
            </div>
          </div>
          <ExampleIssue />
        </div>
      </div>

      <main>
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
              It runs in your GitHub, with your own Claude key
            </h2>
            <p className="mt-5 max-w-[640px] text-xl leading-normal text-[#ddf0e6]">
              Our GitHub App has no permission to read code. The work happens on your runner (the temporary machine GitHub starts for a job), and only the result comes
              back to us.
            </p>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <DataCard title="We never receive" items={NOT_RECEIVED} />
              <DataCard title="We do receive" items={RECEIVED} dark />
            </div>
            <p className="mt-8 max-w-[760px] text-[#ddf0e6]">
              During a job, the code and rows it needs go from your runner to Anthropic under your own account. The Action that runs is open source, so you can check
              every step.{" "}
              <Link href="/docs/data-flow" className={`font-semibold text-white underline underline-offset-4 ${focus}`}>
                See where your data goes
              </Link>
            </p>
          </div>
        </section>

        <section id="pricing" className={`${wrap} grid items-start gap-x-18 gap-y-10 py-20 md:grid-cols-2 lg:py-28`}>
          <div>
            <h2 className={h2}>Pricing</h2>
            <p className="mt-4 max-w-[440px] text-[#2f4d41]">
              You pay us for {N}. Claude and GitHub Actions usage for your jobs is billed to your own accounts, with no markup from us.
            </p>
          </div>
          <div className="flex flex-col items-start gap-4 rounded-[14px] bg-[#edf4f0] p-7 sm:p-9">
            <h3 className="text-[22px] font-semibold">{PLAN.name}</h3>
            <p className="text-[clamp(2rem,4vw,2.75rem)] leading-tight font-semibold tracking-[-0.03em]">{PLAN.price}</p>
            <p className="text-[#2f4d41]">{PLAN.includes}</p>
            <Link href="/signup" className={darkButton}>
              Sign up
            </Link>
          </div>
        </section>

        <section className={`${wrap} grid gap-x-18 gap-y-8 pb-20 md:grid-cols-2 lg:pb-28`}>
          <h2 className={h2}>Common questions</h2>
          <dl>
            {FAQ.map((f) => (
              <div key={f.q} className="border-t border-[#cfe0d7] py-6">
                <dt className="text-xl font-semibold">{f.q}</dt>
                <dd className="mt-2 text-[#2f4d41]">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="bg-[#ff8a4c]">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-12 gap-y-7 py-16 lg:py-20`}>
            <h2 className="max-w-[700px] text-balance text-[clamp(2rem,4.4vw,3.375rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
              Connect a repo and answer your first issue today
            </h2>
            <Link href="/signup" className={`${darkButton} focus-visible:outline-[#0f2e24]`}>
              Sign up
            </Link>
          </div>
        </section>
      </main>

      <footer className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-8 text-base`}>
        <p>
          {N} is made by{" "}
          <a href={COMPANY.url} className={`text-[#0b6b47] underline underline-offset-4 ${focus}`}>
            {COMPANY.name}
          </a>
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          <NavLink href="/docs">Docs</NavLink>
          <NavLink href="/docs/security">Security</NavLink>
          <NavLink href="/docs/faq">FAQ</NavLink>
        </nav>
      </footer>
    </div>
  );
}
