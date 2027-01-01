import { type Solution, SolutionPage } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";

const N = PRODUCT.name;

// Facts: docs/security, docs/data-flow, docs/github-actions (src/content/docs.tsx).
const s: Solution = {
  path: "/for/saas",
  name: "For software teams",
  title: "From a support message to the cause, and a fix",
  intro: (
    <p>
      {N} investigates customer issues in your own GitHub: it reads your code, queries your database read-only, and hands your team the cause, the evidence and a draft
      reply. When it&apos;s a bug, click Create fix to get a pull request.
    </p>
  ),
  blocksTitle: "Fewer support interruptions for your engineers",
  blocks: [
    { title: "Investigations in your GitHub", text: "Jobs run in your own GitHub Actions. Our GitHub App has no permission to read code." },
    { title: "Read-only database", text: "A login that can only read, created for you without SQL. Jobs that write code never get it." },
    { title: "Fix pull requests", text: "Click Create fix and a pull request opens with the change and your tests run. Your team reviews and merges." },
    { title: "Fits your stack", text: "Several repositories as one product, log search, and issue trackers, so the answer has the full picture." },
  ],
  stepsTitle: "Set up in minutes, not a sprint",
  steps: [
    { title: "Connect a channel", text: "WhatsApp, Telegram, Slack or your helpdesk. Suggested answers start right away." },
    { title: "Connect GitHub", text: "Pick your repositories. The main app is chosen for you." },
    { title: "Add the helper file and a key", text: "From the browser: keys are locked by your browser before they're sent. Or use our trial Claude." },
    { title: "Connect the database", text: "Paste the address once, or connect Supabase in one click. A read-only login is created for you." },
  ],
  faq: [
    { q: "Does Chattaloop see our source code?", a: "No. Code is read only inside your own GitHub Actions runner. Only the result, such as file names and line counts, comes back." },
    { q: "Which databases work?", a: "Postgres today, including Supabase. The database must be reachable from GitHub's runners, or you can run jobs on your own runner." },
    { q: "Will it merge or deploy?", a: "Never. Fixes start only when a person clicks, and your team reviews and merges the pull request." },
    { q: "Which AI does it use?", a: "Claude, on your own Anthropic account in your runner. A trial of ours is available so you can start before adding a key." },
  ],
  related: [
    { href: "/security", label: "Security" },
    { href: "/docs/github-actions", label: "GitHub Actions setup" },
    { href: "/docs/read-only-postgres", label: "Read-only Postgres" },
    { href: "/for/agencies", label: "For B2B client support" },
  ],
};

export const metadata = pageMetadata({
  title: `AI support investigations for software teams | ${N}`,
  description: `${N} finds the cause of customer issues in your own GitHub with read-only database access, drafts the reply, and opens a fix pull request. Free during early access.`,
  path: s.path,
  og: "saas",
});

export default function Page() {
  return <SolutionPage s={s} />;
}
