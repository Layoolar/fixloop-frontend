import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { sans } from "@/lib/fonts";
import { PRODUCT } from "@/lib/product";
import { absolute, COMPANY, ORGANIZATION, SUPPORT_EMAIL } from "@/lib/seo";
import { SOCIALS } from "@/lib/social";

// Shared layout and blocks for the public marketing pages. Every claim on these pages must match
// the docs (src/content/docs.tsx) and the code; see docs/SEO-Plan.md for the rules.

const N = PRODUCT.name;

export const wrap = "mx-auto w-full max-w-[1200px] px-6";
export const h2 = "text-balance text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em]";
export const focus = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#ff8a4c]";
export const darkButton = `inline-block rounded-lg bg-[#0f2e24] px-6 py-3.5 font-semibold text-white hover:bg-[#1e4a3b] ${focus}`;
export const lightButton = `inline-block rounded-lg bg-white px-6 py-3.5 font-semibold hover:bg-[#edf4f0] ${focus}`;
export const textLink = `font-semibold text-[#0b6b47] underline underline-offset-4 ${focus}`;

/** Landing pages by channel and audience. Footer "Solutions" and the home page link to them. */
export const SOLUTIONS = [
  { href: "/whatsapp", label: "WhatsApp support" },
  { href: "/telegram", label: "Telegram support" },
  { href: "/slack", label: "Slack support" },
  { href: "/for/saas", label: "For software teams" },
  { href: "/for/agencies", label: "For B2B client support" },
  { href: "/for/woocommerce", label: "For WooCommerce shops" },
] as const;

function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`py-2.5 hover:underline hover:underline-offset-4 ${focus}`}>
      {children}
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-4`}>
      <Link href="/" className={`py-1.5 text-[23px] font-bold tracking-[-0.02em] ${focus}`}>
        {N}
      </Link>
      <nav aria-label="Main" className="flex flex-wrap items-center gap-x-5 text-base font-medium sm:gap-x-6">
        <NavLink href="/#how">How it works</NavLink>
        <NavLink href="/security">Security</NavLink>
        <NavLink href="/pricing">Pricing</NavLink>
        <NavLink href="/docs">Docs</NavLink>
        {/* /overview opens the app when signed in and sends everyone else to /login. */}
        <NavLink href="/overview">Log in</NavLink>
        <Link href="/signup" className={`rounded-lg bg-[#0f2e24] px-4 py-2.5 font-semibold text-white hover:bg-[#1e4a3b] ${focus}`}>
          Sign up
        </Link>
      </nav>
    </header>
  );
}

function FooterList({ title, links }: { title: string; links: ReadonlyArray<{ href: string; label: string }> }) {
  return (
    <div>
      <h2 className="mb-3 text-base font-semibold">{title}</h2>
      <ul className="flex flex-col gap-1.5 text-base text-[#2f4d41]">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={`hover:underline hover:underline-offset-4 ${focus}`}>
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
    <footer className="border-t border-[#cfe0d7] bg-white">
      <div className={`${wrap} grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4`}>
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
          <h2 className="mb-3 text-base font-semibold">Get in touch</h2>
          <p className="text-base">
            <a href={`mailto:${SUPPORT_EMAIL}`} className={textLink}>
              {SUPPORT_EMAIL}
            </a>
          </p>
          {SOCIALS.length > 0 && (
            <ul aria-label={`${N} on social media`} className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-base text-[#2f4d41]">
              {SOCIALS.map((s) => (
                <li key={s.key}>
                  <a href={s.url} rel="me noopener" target="_blank" className={`hover:underline hover:underline-offset-4 ${focus}`}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className={`${wrap} border-t border-[#cfe0d7] py-6 text-base text-[#2f4d41]`}>
        <p>
          {N} is made by{" "}
          <a href={COMPANY.url} className={textLink}>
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
    <div className={`${sans.className} bg-white text-lg leading-[1.55] text-[#0f2e24]`}>
      <JsonLd data={{ "@graph": [ORGANIZATION, ...(schema ?? [])] }} />
      <div className="bg-[#ddf0e6]">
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
    <nav aria-label="Breadcrumb" className="mb-6 text-base text-[#2f4d41]">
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
      <div className="mt-6 max-w-[680px] text-xl leading-normal">{intro}</div>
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
      {note && <p className="mt-5 text-base text-[#2f4d41]">{note}</p>}
    </div>
  );
}

export type Block = { title: string; text: ReactNode };

/** A section with a heading and 2–4 cards. */
export function Blocks({ title, intro, blocks, id }: { title: string; intro?: ReactNode; blocks: Block[]; id?: string }) {
  return (
    <section id={id} className={`${wrap} py-16 lg:py-24`}>
      <h2 className={`${h2} max-w-[760px]`}>{title}</h2>
      {intro && <div className="mt-4 max-w-[680px] text-[#2f4d41]">{intro}</div>}
      <ul className={`mt-10 grid gap-5 sm:grid-cols-2 ${blocks.length > 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {blocks.map((b) => (
          <li key={b.title} className="rounded-[14px] bg-[#edf4f0] p-7">
            <h3 className="mb-2.5 text-[22px] leading-tight font-semibold">{b.title}</h3>
            <div className="text-[#0f2e24]">{b.text}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Numbered steps on a dark band. */
export function Steps({ title, steps }: { title: string; steps: Block[] }) {
  return (
    <section className="bg-[#0f2e24] text-white">
      <div className={`${wrap} py-16 lg:py-24`}>
        <h2 className={`${h2} max-w-[760px]`}>{title}</h2>
        <ol className={`mt-10 grid gap-5 sm:grid-cols-2 ${steps.length > 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-[14px] bg-[#1e4a3b] p-7">
              <h3 className="mb-2.5 text-[22px] leading-tight font-semibold">
                {i + 1}. {s.title}
              </h3>
              <div className="text-[#ddf0e6]">{s.text}</div>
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
          <div key={f.q} className="border-t border-[#cfe0d7] py-6">
            <dt className="text-xl font-semibold">{f.q}</dt>
            <dd className="mt-2 text-[#2f4d41]">{f.a}</dd>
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
    <section className="bg-[#ff8a4c]">
      <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-12 gap-y-7 py-16 lg:py-20`}>
        <div>
          <h2 className="max-w-[700px] text-balance text-[clamp(2rem,4.4vw,3.375rem)] font-semibold leading-[1.05] tracking-[-0.03em]">{title}</h2>
          <p className="mt-3 text-xl">Free during early access. No card needed.</p>
        </div>
        <Link href="/signup" className={`${darkButton} focus-visible:outline-[#0f2e24]`}>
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
        `mx-auto flex w-full max-w-[820px] flex-col gap-4 px-6 py-14 text-[#0f2e24] lg:py-20 ` +
        "[&_h2]:mt-6 [&_h2]:text-[28px] [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:tracking-[-0.02em] " +
        "[&_h3]:mt-3 [&_h3]:text-xl [&_h3]:font-semibold " +
        "[&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-6 " +
        "[&_a]:font-semibold [&_a]:text-[#0b6b47] [&_a]:underline [&_a]:underline-offset-4"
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
