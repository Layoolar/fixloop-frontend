import { type Solution, SolutionPage } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";

const N = PRODUCT.name;

// Facts: Checklist Phases 13, 15, 16, 18 (groups per client, people directory, team group, past issues per client).
const s: Solution = {
  path: "/for/agencies",
  name: "For B2B client support",
  title: "One chat group per client, answered fast",
  intro: (
    <p>
      If you support business clients in Telegram groups, Slack channels or WhatsApp, {N} keeps each client separate, knows who is writing, and drafts answers your team
      approves.
    </p>
  ),
  blocksTitle: "Built for teams with many clients",
  blocks: [
    { title: "Clients kept apart", text: "Each group or channel belongs to one client. One client's past issues never appear in another client's answers." },
    { title: "Knows who's writing", text: "A people directory maps each person to their client, so investigations look at the right account." },
    { title: "Team approvals", text: "Drafts arrive in your team group or channel with Approve, Edit and Discard buttons." },
    { title: "Per-client settings", text: "Turn the instant “we got this” note on or off for each client." },
  ],
  stepsTitle: "Bring your client groups in",
  steps: [
    { title: "Sign up", text: "Create your workspace." },
    { title: "Connect Telegram or Slack", text: "Shared bot or Add to Slack; WhatsApp for one-to-one chats." },
    { title: "Link each client", text: "A one-time link per client group, or set each Slack channel to its client." },
    { title: "Add your team group", text: "Approve drafts from where your team already talks." },
  ],
  faq: [
    { q: "Can one client see another client's information?", a: "Drafts for a client only use that client's past issues and your shared knowledge. Each group or channel is linked to one client." },
    { q: "Do my clients need to install anything?", a: "No. They keep writing in the Telegram group, Slack channel or WhatsApp chat they already use." },
    { q: "Who approves replies?", a: "Your team, from the app, a Telegram team group or a Slack team channel, according to each teammate's role." },
  ],
  related: [
    { href: "/telegram", label: "Telegram support" },
    { href: "/slack", label: "Slack support" },
    { href: "/for/saas", label: "For software teams" },
    { href: "/pricing", label: "Pricing" },
  ],
};

export const metadata = pageMetadata({
  title: `AI support for B2B client groups | ${N}`,
  description: `Support business clients in Telegram groups and Slack channels. ${N} keeps clients apart and drafts replies your team approves. Free during early access.`,
  path: s.path,
  og: "agencies",
});

export default function Page() {
  return <SolutionPage s={s} />;
}
