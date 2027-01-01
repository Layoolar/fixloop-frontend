import Link from "next/link";
import { breadcrumbSchema, CtaBand, PageHero, Prose, PublicPage } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { COMPANY, ORG_ID, pageMetadata } from "@/lib/seo";

const N = PRODUCT.name;
const crumbs = [{ name: "About", path: "/about" }];

export const metadata = pageMetadata({
  title: `About ${N}`,
  description: `${N} connects customer support and engineering: an AI agent that answers customers in the chat apps they use and finds the cause when something breaks. Made by ${COMPANY.name}.`,
  path: "/about",
  og: "about",
});

const schema = [breadcrumbSchema(crumbs), { "@type": "AboutPage", name: `About ${N}`, about: { "@id": ORG_ID } }];

export default function AboutPage() {
  return (
    <PublicPage
      schema={schema}
      hero={
        <PageHero
          crumbs={crumbs}
          title="Support and engineering, in one loop"
          intro={<p>{N} is an AI support agent that answers customers where they already write, and finds the cause when something breaks.</p>}
          cta={false}
        />
      }
    >
      <Prose>
        <h2>Why we built it</h2>
        <p>
          Many customer questions can&apos;t be answered from a help page. &quot;Where is my payout?&quot;, &quot;Why was I charged twice?&quot;, &quot;The app won&apos;t let me log
          in.&quot; Someone has to look at the account, the logs or the code. In small teams that someone is often the founder or an engineer, pulled away from building.
        </p>
        <p>
          And more and more customers don&apos;t write emails or open tickets. They send a WhatsApp message, or post in a Telegram or Slack group shared with their supplier.
        </p>
        <p>
          {N} brings both together. It answers common questions from your website and files in minutes. For the rest, it investigates in your own GitHub, with read-only
          access to your database, and hands your team the cause, the evidence and a draft reply. When it&apos;s a bug, it can open a fix for review.
        </p>
        <h2>How we build it</h2>
        <ul>
          <li>
            <b>A person approves every reply.</b> {N} drafts; your team decides what customers see.
          </li>
          <li>
            <b>Your code stays with you.</b> Investigations run in your GitHub Actions. Our GitHub App can&apos;t read your code.
          </li>
          <li>
            <b>Read-only by default.</b> The database login {N} uses can only read, and jobs that write code never get it.
          </li>
          <li>
            <b>Open to checking.</b> The Action that runs in your repository is open source. <Link href="/security">See how it&apos;s enforced</Link>.
          </li>
          <li>
            <b>Plain words.</b> Setup is built for non-technical founders first, with a one-link hand-off to a developer for the deeper steps.
          </li>
        </ul>
        <h2>Who we are</h2>
        <p>
          {N} is made by <a href={COMPANY.url}>{COMPANY.name}</a>, a software company in {COMPANY.country}. We build tools that make support faster for teams whose customers
          live in chat apps.
        </p>
        <p>
          Questions, partnerships or press: <Link href="/contact">contact us</Link>.
        </p>
      </Prose>
      <CtaBand />
    </PublicPage>
  );
}
