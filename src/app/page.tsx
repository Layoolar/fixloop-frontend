import Link from "next/link";
import { CtaBand, darkButton, Faq, faqSchema, focus, h2, lightButton, PublicPage, SOLUTIONS, textLink, wrap } from "@/components/site";
import { LogoMark } from "@/components/Logo";
import { IconBranch, IconCheck, IconCode, IconMessage, IconShield, IconSpark } from "@/components/icons";
import { PRODUCT } from "@/lib/product";
import { absolute, ORG_ID, pageMetadata, SITE_URL } from "@/lib/seo";

// Public landing page. Every claim must match docs/security and docs/data-flow (src/content/docs.tsx).

const N = PRODUCT.name;
const DESCRIPTION = `AI support agent for WhatsApp, Telegram and Slack. Answers from your website in minutes, finds the cause of bugs in your GitHub, and you approve every reply.`;

export const metadata = pageMetadata({ title: `AI support agent for WhatsApp, Telegram and Slack | ${N}`, description: DESCRIPTION, path: "/", og: "home" });

const CHANNELS = ["WhatsApp", "Telegram", "Slack", "Zendesk", "Intercom", "Freshdesk", "HubSpot"];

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
];

const FAQ = [
  { q: "Can it message my customers by itself?", a: "A person approves every answer. You can also turn on a short “we got your message” note." },
  { q: "Can it change my database?", a: "You give it a read-only Postgres user. Jobs that write code never get the database connection." },
  { q: "What do I need to start?", a: "Only a channel your customers use. Add your website or files and suggested answers arrive in about 5 minutes. No GitHub and no Claude key needed to start." },
  { q: "Do I need a developer?", a: "Not to start. To answer questions about orders and accounts, and to fix bugs, connect your app's code: send your developer a link and they finish it in a few minutes." },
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
    <div className={`rounded-2xl p-7 sm:p-9 ${dark ? "border border-white/10 bg-ink-2" : "bg-white text-ink"}`}>
      <h3 className="mb-3.5 text-2xl font-semibold">{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item} className={`flex gap-3 border-t py-3 ${dark ? "border-white/10 text-zinc-200" : "border-line"}`}>
            <span aria-hidden="true" className={dark ? "text-[#ffb59c]" : "text-brand"}>
              {dark ? "→" : "✕"}
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}


/** The hero picture: one issue from message to fix. A picture, so nothing in it is a real control. */
function ProductWindow() {
  return (
    <figure className="relative min-w-0">
      <figcaption className="sr-only">
        Example: a customer asks on WhatsApp why their payout is pending. {N} reads the code and the database, finds the line that causes it, opens a tested fix as a pull
        request and drafts the reply. A person approves both.
      </figcaption>
      <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[36px] bg-[radial-gradient(closest-side,rgb(18_64_224/0.18),transparent)]" />
      <div aria-hidden="true" className="overflow-hidden rounded-2xl border border-[#d9dcea] bg-white text-left text-ink shadow-window">
        <div className="flex items-center gap-2 border-b border-line bg-[#f7f7f9] px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="mx-auto rounded-md bg-white px-3 py-0.5 text-xs text-zinc-500 ring-1 ring-line">app.chattaloop.com/issues/payout-pending</span>
        </div>
        <div className="grid grid-cols-[48px_minmax(0,1fr)]">
          <div className="flex flex-col items-center gap-3 border-r border-line bg-[#f1f1f3] py-3.5">
            <LogoMark size={24} />
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`size-6 rounded-lg ${i === 1 ? "bg-white shadow-card ring-1 ring-line" : "bg-zinc-200/70"}`} />
            ))}
          </div>
          <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-[15px] font-semibold">Payout stuck as pending</p>
              <span className="text-xs text-zinc-500">Tolu A. · WhatsApp</span>
            </div>
            <p className="max-w-[88%] self-start rounded-2xl rounded-bl-md bg-zinc-100 px-3.5 py-2 text-[14px] leading-snug">
              Hi, my payout has shown “pending” since this morning. Is something wrong?
            </p>

            {/* The cause, found in the customer's own code. */}
            <div className="overflow-hidden rounded-xl border border-line">
              <div className="flex items-center justify-between gap-2 border-b border-line bg-[#f7f7f9] px-3.5 py-2">
                <p className="flex items-center gap-1.5 text-[13px] font-semibold">
                  <IconCode width={15} height={15} className="text-brand" /> Cause found in your code
                </p>
                <span className="font-mono text-[12px] text-zinc-500">src/payouts/retry.ts:42</span>
              </div>
              <div className="bg-ink px-3.5 py-2.5 font-mono text-[12.5px] leading-relaxed [font-variant-ligatures:none] wrap-anywhere">
                <p className="text-zinc-500">{"// retry skips payouts stuck in “processing”"}</p>
                <p className="-mx-3.5 bg-[#3b1a1f] px-3.5 text-[#ffb4b4]">- if (p.status !== &quot;pending&quot;) continue;</p>
                <p className="-mx-3.5 bg-[#12301f] px-3.5 text-[#a6f0c0]">+ if (![&quot;pending&quot;, &quot;processing&quot;].includes(p.status)) continue;</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-2 rounded-xl border border-line p-3.5">
                <p className="flex items-center gap-1.5 text-[13px] font-semibold">
                  <IconBranch width={15} height={15} className="text-violet-600" /> Fix ready
                </p>
                <p className="text-[13px] leading-snug text-zinc-600">Pull request #214 · 1 file changed</p>
                <p className="flex flex-wrap gap-1.5 text-[12px] font-medium">
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-800 ring-1 ring-emerald-200">✓ Tests passed</span>
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-600 ring-1 ring-zinc-200">You merge it</span>
                </p>
              </div>
              <div className="flex flex-col gap-2 rounded-xl border border-[#ffc9b5] p-3.5 ring-4 ring-accent/10">
                <p className="text-[13px] font-semibold text-[#b93a12]">Reply ready</p>
                <p className="text-[13px] leading-snug">Your money is safe. It went through at the bank; we&apos;re fixing the status now.</p>
                <span className="self-start rounded-lg bg-brand px-3 py-1.5 text-[13px] font-semibold text-white">Approve &amp; send</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

const FLOW_ICONS = [IconMessage, IconCode, IconSpark, IconCheck];

export default function LandingPage() {
  const hero = (
    <div className={`${wrap} grid items-center gap-x-14 gap-y-14 pt-10 pb-20 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:pt-14 lg:pb-24`}>
      <div>
        <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-line bg-white/80 px-3 py-1 text-sm font-medium text-brand">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" /> Free during early access
        </p>
        <h1 className="text-balance text-[clamp(2.4rem,4.6vw,3.4rem)] font-semibold leading-[1.03] tracking-[-0.04em]">
          AI support that answers your customers and finds what broke
        </h1>
        <p className="mt-6 max-w-[540px] text-xl leading-normal text-zinc-600">
          {N} answers customers on WhatsApp, Telegram and Slack. When it&apos;s a bug, it finds the cause in your code and opens a tested fix. A person approves every reply
          and every merge.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/signup" className={darkButton}>
            Sign up free
          </Link>
          <Link href="#how" className={lightButton}>
            See how it works
          </Link>
        </div>
        <p className="mt-4 text-[15px] text-zinc-500">No card needed. Start answering in about 5 minutes.</p>
      </div>
      <ProductWindow />
    </div>
  );

  return (
    <PublicPage hero={hero} schema={schema}>
      <section aria-labelledby="channels" className={`${wrap} flex flex-col items-center gap-5 pt-14 text-center`}>
        <h2 id="channels" className="font-sans text-[15px] font-medium tracking-normal text-zinc-500">
          Works where your customers already write
        </h2>
        <ul className="flex flex-wrap justify-center gap-2.5">
          {CHANNELS.map((c) => (
            <li key={c} className="rounded-full border border-line bg-white px-4 py-2 font-display text-[17px] font-semibold text-zinc-800 shadow-card">
              {c}
            </li>
          ))}
        </ul>
      </section>

      <section className={`${wrap} grid gap-5 pt-16 md:grid-cols-2`}>
        {LEVELS.map((l, i) => (
          <div key={l.title} className={`rounded-2xl p-8 sm:p-10 ${i === 0 ? "bg-brand text-white" : "border border-line bg-white shadow-card"}`}>
            <span aria-hidden="true" className={`mb-6 grid size-11 place-items-center rounded-xl ${i === 0 ? "bg-white/15 text-white" : "bg-brand-soft text-brand"}`}>
              {i === 0 ? <IconMessage width={22} height={22} /> : <IconBranch width={22} height={22} />}
            </span>
            <h2 className="mb-2.5 text-[28px] leading-tight font-semibold tracking-[-0.02em]">{l.title}</h2>
            <p className={i === 0 ? "text-white/85" : "text-zinc-600"}>{l.text}</p>
          </div>
        ))}
      </section>

      <section id="how" className={`${wrap} scroll-mt-6 py-20 lg:py-28`}>
        <h2 className={`${h2} max-w-[720px]`}>From a message to an answer, or a fix</h2>
        <ol className="relative mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => {
            const Icon = FLOW_ICONS[i]!;
            const last = i === STEPS.length - 1;
            return (
              <li key={s.title} className={`relative rounded-2xl p-7 ${last ? "bg-ink text-white" : "border border-line bg-white shadow-card"}`}>
                <span aria-hidden="true" className={`mb-6 grid size-11 place-items-center rounded-xl ${last ? "bg-accent text-white" : "bg-brand-soft text-brand"}`}>
                  <Icon width={22} height={22} />
                </span>
                <h3 className="mb-2.5 text-[21px] leading-tight font-semibold">{s.title}</h3>
                <p className={last ? "text-zinc-300" : "text-zinc-600"}>{s.text}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section id="your-data" className="bg-ink text-white">
        <div className={`${wrap} py-20 lg:py-28`}>
          <span aria-hidden="true" className="mb-6 grid size-12 place-items-center rounded-xl bg-white/10 text-[#ffb59c]">
            <IconShield width={24} height={24} />
          </span>
          <h2 className="max-w-[820px] text-balance text-[clamp(2.125rem,4.4vw,3.375rem)] font-semibold leading-[1.05] tracking-[-0.03em]">Deep answers run in your own GitHub</h2>
          <p className="mt-5 max-w-[640px] text-xl leading-normal text-zinc-300">
            Our GitHub App has no permission to read code. Investigations run on your runner (the temporary machine GitHub starts for a job), and only the result comes
            back to us.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <DataCard title="We never receive" items={NOT_RECEIVED} />
            <DataCard title="We do receive" items={RECEIVED} dark />
          </div>
          <p className="mt-8 max-w-[760px] text-zinc-300">
            During a job, the code and rows it needs go from your runner to Anthropic under your own account. The Action that runs is open source, so you can check
            every step.{" "}
            <Link href="/security" className={`font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white ${focus}`}>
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
              <Link
                href={s.href}
                className={`group flex h-full items-center justify-between rounded-2xl border border-line bg-white p-7 font-display text-[21px] font-semibold shadow-card transition hover:-translate-y-0.5 hover:border-brand-line hover:shadow-lift ${focus}`}
              >
                {s.label}
                <span aria-hidden="true" className="text-brand transition group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="pricing" className={`${wrap} grid items-start gap-x-18 gap-y-10 pb-20 md:grid-cols-2 lg:pb-28`}>
        <div>
          <h2 className={h2}>Pricing</h2>
          <p className="mt-4 max-w-[440px] text-zinc-600">
            Investigations run in your own GitHub Actions and use Claude on your own Anthropic account, so that usage is billed to you directly, with no markup from us.
          </p>
        </div>
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-white p-8 shadow-lift sm:p-10">
          <h3 className="text-[21px] font-semibold">Early access</h3>
          <p className="font-display text-[clamp(2.5rem,5vw,3.5rem)] leading-none font-semibold tracking-[-0.04em]">Free</p>
          <p className="text-zinc-600">Everything in {N}, with a trial of our Claude so you can start without a key.</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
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
