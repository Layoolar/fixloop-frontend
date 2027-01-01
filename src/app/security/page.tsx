import { Blocks, breadcrumbSchema, CtaBand, Faq, faqSchema, PageHero, PublicPage, Related, Steps } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";

const N = PRODUCT.name;
const crumbs = [{ name: "Security", path: "/security" }];

export const metadata = pageMetadata({
  title: `Security: read-only access and human approval | ${N}`,
  description: `How ${N} keeps your code and data safe: investigations run in your own GitHub, the database login can only read, secrets are sealed in your browser, and a person approves every reply.`,
  path: "/security",
  og: "security",
});

// Every line here must match docs/security and docs/data-flow (src/content/docs.tsx) and the code.
const FAQ = [
  { q: "Does Chattaloop see my source code?", a: "No. Our GitHub App has no permission to read code. Code is read only inside your own GitHub Actions runner, and only the result comes back to us." },
  { q: "Can it change my database?", a: "No. It uses a login that can only read (SELECT). Jobs that write code never get the database connection at all." },
  { q: "Where do my keys go?", a: "Into your GitHub secrets. When you paste a key on the Setup page, your browser locks it with your repository's own key from GitHub before anything is sent, so we can't open it." },
  { q: "Can the AI message customers or merge code by itself?", a: "No. Replies are sent only after a person approves them, fixes start only when a person clicks, and pull requests are never merged by Chattaloop." },
  { q: "Can I delete everything?", a: "Yes. Owners can delete the workspace in Settings: every conversation, job, draft and log entry is deleted and the GitHub App is uninstalled." },
];

const schema = [breadcrumbSchema(crumbs), faqSchema(FAQ)];

export default function SecurityPage() {
  return (
    <PublicPage
      schema={schema}
      hero={
        <PageHero
          crumbs={crumbs}
          title="Read-only by design. A person approves every reply."
          intro={
            <p>
              {N} is built so the AI can look, but not touch. Investigations run in your own GitHub, the database login can only read, and nothing reaches a customer
              without your team.
            </p>
          }
          cta={false}
        />
      }
    >
      <Blocks
        title="What we see, and what we never see"
        blocks={[
          { title: "We see", text: "Support messages, the diagnosis and draft reply, the text of each SQL query with its row count, and file names and line counts of a fix." },
          { title: "We never see", text: "Your source code, your database password or your own Claude key. Database rows stay with you unless you turn sharing on." },
          { title: "Kept encrypted", text: "Channel tokens such as your Telegram bot token are encrypted at rest and control that channel only." },
        ]}
      />
      <Steps
        title="How it's enforced"
        steps={[
          { title: "Split jobs", text: "Investigate jobs get the read-only database but can't edit files or run commands. Fix jobs can edit code but never get the database." },
          { title: "Fixed tools", text: "The agent's tools are fixed in the open-source Action: no shell, no web access, and no access to .env files, keys or anything outside the checkout." },
          { title: "Secrets redacted", text: "Everything sent back is scanned for secrets and redacted. A fix whose changes look like they contain a secret opens no pull request." },
          { title: "People decide", text: "Replies go out only after approval. Text from customers, code and data is treated as data: it can't change the agent's permissions." },
        ]}
      />
      <Blocks
        title="Your choices"
        blocks={[
          { title: "Your own Claude", text: "Use your own Anthropic key, so your code and data go to Claude under your account. Our trial Claude is optional and clearly marked." },
          { title: "Retention", text: "Choose how many days to keep conversations. Older messages, drafts and job logs are deleted every hour." },
          { title: "Roles and audit log", text: "Give each teammate the role they need. Important actions are recorded in an audit log that owners and admins can download." },
        ]}
      />
      <Faq faq={FAQ} />
      <Related
        links={[
          { href: "/docs/security", label: "Security and data (full details)" },
          { href: "/docs/data-flow", label: "Where your data goes" },
          { href: "/privacy", label: "Privacy policy" },
        ]}
      />
      <CtaBand />
    </PublicPage>
  );
}
