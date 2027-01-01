import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { Logo } from "@/components/Logo";
import { PRODUCT } from "@/lib/product";
import { absolute, COMPANY, ORGANIZATION, SUPPORT_EMAIL } from "@/lib/seo";
import { SOCIALS } from "@/lib/social";

// Shared layout and blocks for the public marketing pages. Every claim on these pages must match
// the docs (src/content/docs.tsx) and the code; see docs/SEO-Plan.md for the rules.

const N = PRODUCT.name;

export const wrap = "mx-auto w-full max-w-[1240px] px-6";
export const h2 = "text-balance text-[clamp(2rem,3.6vw,2.875rem)] font-semibold leading-[1.06] tracking-[-0.03em]";
export const focus = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand";
/** Main action: cobalt. (Name kept from the old palette.) */
export const darkButton = `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 font-semibold text-white shadow-[0_1px_0_rgb(255_255_255/0.2)_inset,0_8px_20px_-8px_rgb(18_64_224/0.6)] transition hover:bg-brand-hover ${focus}`;
export const lightButton = `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-white px-6 font-semibold text-ink shadow-card transition hover:border-zinc-300 hover:bg-zinc-50 ${focus}`;
export const textLink = `font-semibold text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand ${focus}`;

/** Landing pages by channel and audience. Footer "Solutions" and the home page link to them. */
export const SOLUTIONS = [
  { href: "/whatsapp", label: "WhatsApp support" },
  { href: "/telegram", label: "Telegram support" },
  { href: "/slack", label: "Slack support" },
  { href: "/for/saas", label: "For software teams" },
  { href: "/for/agencies", label: "For B2B client support" },
] as const;

function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`rounded-lg px-3 py-2 text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-ink ${focus}`}>
      {children}
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-4`}>
      <Link href="/" className={`rounded-lg py-1.5 ${focus}`} aria-label={`${N} home`}>
        <Logo size={28} />
      </Link>
      <nav aria-label="Main" className="flex flex-wrap items-center gap-x-1 text-[15px] font-medium">
        <NavLink href="/#how">How it works</NavLink>
        <NavLink href="/security">Security</NavLink>
        <NavLink href="/pricing">Pricing</NavLink>
        <NavLink href="/docs">Docs</NavLink>
        {/* /overview opens the app when signed in and sends everyone else to /login. */}
        <NavLink href="/overview">Log in</NavLink>
        <Link href="/signup" className={`ml-2 inline-flex min-h-10 items-center rounded-xl bg-ink px-4 font-semibold text-white transition hover:bg-ink-2 ${focus}`}>
          Sign up free
        </Link>
      </nav>
    </header>
  );
}

function FooterList({ title, links }: { title: string; links: ReadonlyArray<{ href: string; label: string }> }) {
  return (
    <div>
      <h2 className="mb-3 font-sans text-sm font-semibold text-white">{title}</h2>
      <ul className="flex flex-col gap-2 text-[15px] text-zinc-400">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={`hover:text-white ${focus}`}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink text-zinc-300">
      <div className={`${wrap} grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]`}>
        <div className="flex flex-col items-start gap-4">
          <Logo dark size={28} />
          <p className="max-w-[260px] text-[15px] text-zinc-400">AI support for WhatsApp, Telegram and Slack. A person approves every reply.</p>
        </div>
        <FooterList
          title="Product"
          links={[
            { href: "/#how", label: "How it works" },
            { href: "/pricing", label: "Pricing" },
            { href: "/security", label: "Security" },
            { href: "/docs", label: "Docs" },
          ]}
        />
        <FooterList title="Solutions" links={SOLUTIONS} />
        <FooterList
          title="Company"
          links={[
            { href: "/about", label: "About" },
            { href: "/contact", label: "Contact" },
            { href: "/privacy", label: "Privacy policy" },
            { href: "/terms", label: "Terms" },
          ]}
        />
        <div>
          <h2 className="mb-3 font-sans text-sm font-semibold text-white">Get in touch</h2>
          <p className="text-[15px]">
            <a href={`mailto:${SUPPORT_EMAIL}`} className={`font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white ${focus}`}>
              {SUPPORT_EMAIL}
            </a>
          </p>
          {SOCIALS.length > 0 && (
            <ul aria-label={`${N} on social media`} className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[15px] text-zinc-400">
              {SOCIALS.map((s) => (
                <li key={s.key}>
                  <a href={s.url} rel="me noopener" target="_blank" className={`hover:text-white ${focus}`}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className={`${wrap} border-t border-white/10 py-6 text-sm text-zinc-400`}>
        <p>
          © {new Date().getFullYear()} {N} is made by{" "}
          <a href={COMPANY.url} className={`font-medium text-zinc-200 underline decoration-white/30 underline-offset-4 hover:text-white ${focus}`}>
            {COMPANY.name}
          </a>
          .
        </p>
      </div>
    </footer>
  );
}

/**
 * A public page: fonts, header, footer and the Organization data.
 * `hero` sits on the mint band under the header; `children` is the main content.
 */
export function PublicPage({ hero, children, schema }: { hero: ReactNode; children?: ReactNode; schema?: object[] }) {
  return (
    <div className="bg-white text-[17px] leading-[1.6] text-ink">
      <JsonLd data={{ "@graph": [ORGANIZATION, ...(schema ?? [])] }} />
      <div className="relative isolate overflow-hidden border-b border-line bg-[radial-gradient(ellipse_80%_60%_at_70%_0%,#e3e9ff_0%,#ffffff_65%)]">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(#e6e9f2_1px,transparent_1px),linear-gradient(90deg,#e6e9f2_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        />
        <SiteHeader />
        {hero}
      </div>
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

export type Crumb = { name: string; path: string };

/** Visible breadcrumbs plus the matching BreadcrumbList data. */
export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...crumbs].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absolute(c.path) })),
  };
}

function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  const all = [{ name: "Home", path: "/" }, ...crumbs];
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-[15px] text-zinc-500">
      <ol className="flex flex-wrap gap-x-2">
        {all.map((c, i) => (
          <li key={c.path} className="flex gap-x-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i === all.length - 1 ? (
              <span aria-current="page">{c.name}</span>
            ) : (
              <Link href={c.path} className={`hover:underline hover:underline-offset-4 ${focus}`}>
                {c.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The top of an inner page: breadcrumbs, one H1, an intro and the main buttons. */
export function PageHero({ crumbs, title, intro, cta = true, note }: { crumbs: Crumb[]; title: string; intro: ReactNode; cta?: boolean; note?: ReactNode }) {
  return (
    <div className={`${wrap} pt-8 pb-16 lg:pt-12 lg:pb-20`}>
      <Breadcrumbs crumbs={crumbs} />
      <h1 className="max-w-[860px] text-balance text-[clamp(2.25rem,4.4vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.035em]">{title}</h1>
      <div className="mt-6 max-w-[680px] text-xl leading-normal text-zinc-700">{intro}</div>
      {cta && (
        <div className="mt-8 flex flex-wrap gap-3.5">
          <Link href="/signup" className={darkButton}>
            Sign up free
          </Link>
          <Link href="/docs/getting-started" className={lightButton}>
            See how setup works
          </Link>
        </div>
      )}
      {note && <p className="mt-5 text-[15px] text-zinc-500">{note}</p>}
    </div>
  );
}

export type Block = { title: string; text: ReactNode };

/** A section with a heading and 2–4 cards. */
export function Blocks({ title, intro, blocks, id }: { title: string; intro?: ReactNode; blocks: Block[]; id?: string }) {
  return (
    <section id={id} className={`${wrap} py-16 lg:py-24`}>
      <h2 className={`${h2} max-w-[760px]`}>{title}</h2>
      {intro && <div className="mt-4 max-w-[680px] text-zinc-600">{intro}</div>}
      <ul className={`mt-10 grid gap-5 sm:grid-cols-2 ${blocks.length > 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {blocks.map((b) => (
          <li key={b.title} className="rounded-2xl border border-line bg-white p-7 shadow-card">
            <h3 className="mb-2.5 text-[21px] leading-tight font-semibold">{b.title}</h3>
            <div className="text-zinc-600">{b.text}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Numbered steps on a dark band. */
export function Steps({ title, steps }: { title: string; steps: Block[] }) {
  return (
    <section className="bg-ink text-white">
      <div className={`${wrap} py-16 lg:py-24`}>
        <h2 className={`${h2} max-w-[760px]`}>{title}</h2>
        <ol className={`mt-10 grid gap-5 sm:grid-cols-2 ${steps.length > 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-white/10 bg-ink-2 p-7">
              <span aria-hidden="true" className="mb-5 grid size-9 place-items-center rounded-full bg-brand font-display text-[15px] font-semibold">
                {i + 1}
              </span>
              <h3 className="mb-2.5 text-[21px] leading-tight font-semibold">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <div className="text-zinc-300">{s.text}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export type Qa = { q: string; a: string };

/** FAQPage data for a visible FAQ. Answers are plain text so the data matches what people read. */
export function faqSchema(faq: Qa[]) {
  return { "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
}

export function Faq({ faq, title = "Common questions" }: { faq: Qa[]; title?: string }) {
  return (
    <section className={`${wrap} grid gap-x-18 gap-y-8 py-16 md:grid-cols-2 lg:py-24`}>
      <h2 className={h2}>{title}</h2>
      <dl>
        {faq.map((f) => (
          <div key={f.q} className="border-t border-line py-6">
            <dt className="font-display text-xl font-semibold tracking-[-0.01em]">{f.q}</dt>
            <dd className="mt-2 text-zinc-600">{f.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Links to related pages, so every page links onward. */
export function Related({ links }: { links: ReadonlyArray<{ href: string; label: string }> }) {
  return (
    <section className={`${wrap} pb-16 lg:pb-24`}>
      <h2 className="text-xl font-semibold">Related</h2>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={textLink}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The orange sign-up band at the end of a page. */
export function CtaBand({ title = "Start answering customers today" }: { title?: string }) {
  return (
    <section className={`${wrap} pb-16 lg:pb-24`}>
      <div className="relative isolate flex flex-wrap items-center justify-between gap-x-12 gap-y-7 overflow-hidden rounded-3xl bg-brand px-8 py-14 text-white sm:px-14 lg:py-16">
        <div aria-hidden="true" className="absolute -top-24 -right-16 -z-10 size-80 rounded-full bg-[#3a62ff] blur-2xl" />
        <div aria-hidden="true" className="absolute -bottom-28 left-1/3 -z-10 size-72 rounded-full bg-[#0b2aa8] blur-2xl" />
        <div>
          <h2 className="max-w-[680px] text-balance text-[clamp(2rem,4vw,3.125rem)] font-semibold leading-[1.05] tracking-[-0.03em]">{title}</h2>
          <p className="mt-3 text-xl text-white/80">Free during early access. No card needed.</p>
        </div>
        <Link href="/signup" className={`inline-flex min-h-12 items-center rounded-xl bg-white px-6 font-semibold text-ink transition hover:bg-zinc-100 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white`}>
          Sign up free
        </Link>
      </div>
    </section>
  );
}

/** Long-form text (legal pages, About) with readable spacing. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div
      className={
        `mx-auto flex w-full max-w-[760px] flex-col gap-4 px-6 py-14 text-zinc-800 lg:py-20 ` +
        "[&_h2]:mt-6 [&_h2]:text-[28px] [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:tracking-[-0.02em] " +
        "[&_h3]:mt-3 [&_h3]:text-xl [&_h3]:font-semibold " +
        "[&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-6 " +
        "[&_a]:font-semibold [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 [&_h2]:text-ink [&_h3]:text-ink"
      }
    >
      {children}
    </div>
  );
}

/** A yellow notice for drafts that need legal review. */
export function DraftNotice({ children }: { children: ReactNode }) {
  return <p className="rounded-lg bg-amber-100 px-4 py-3 font-medium text-amber-950">{children}</p>;
}

export type Solution = {
  path: string;
  name: string;
  title: string;
  intro: ReactNode;
  blocksTitle: string;
  blocks: Block[];
  stepsTitle: string;
  steps: Block[];
  faq: Qa[];
  related: ReadonlyArray<{ href: string; label: string }>;
};

/** A landing page for one channel or audience: hero, what it does, setup steps, FAQ, related links. */
export function SolutionPage({ s }: { s: Solution }) {
  const crumbs = [{ name: s.name, path: s.path }];
  return (
    <PublicPage schema={[breadcrumbSchema(crumbs), faqSchema(s.faq)]} hero={<PageHero crumbs={crumbs} title={s.title} intro={s.intro} note="Free during early access. No card needed." />}>
      <Blocks title={s.blocksTitle} blocks={s.blocks} />
      <Steps title={s.stepsTitle} steps={s.steps} />
      <Faq faq={s.faq} />
      <Related links={s.related} />
      <CtaBand />
    </PublicPage>
  );
}
