import { type Solution, SolutionPage } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";

const N = PRODUCT.name;

// Facts: docs/slack (src/content/docs.tsx) and Checklist Phase 22 ("Add to Slack").
const s: Solution = {
  path: "/slack",
  name: "Slack support",
  title: "An AI support agent for Slack",
  intro: (
    <p>
      Support clients in shared Slack channels. {N} suggests each reply, finds the cause of account and bug issues, and your team approves right in Slack.
    </p>
  ),
  blocksTitle: "Support in the channels your clients already use",
  blocks: [
    { title: "Add to Slack", text: `Install ${N} with one click, or use your own Slack app from our manifest.` },
    { title: "Slack Connect channels", text: "Shared channels with clients work like any other channel. Set each one to its client once." },
    { title: "Approve in Slack", text: "Your team channel gets Approve, Edit and Discard buttons. Only teammates whose role can reply can approve." },
  ],
  stepsTitle: "Live on Slack in minutes",
  steps: [
    { title: "Sign up", text: "Create your workspace." },
    { title: "Add to Slack", text: "Approve the install in your Slack workspace." },
    { title: "Invite the bot", text: "Add it to each client channel and to your team channel." },
    { title: "Approve the first draft", text: "Answers come from your website and files; deeper ones from your GitHub." },
  ],
  faq: [
    { q: "Does it work with Slack Connect?", a: "Yes. Shared channels with your clients work the same way as your own channels." },
    { q: "Who can approve replies from Slack?", a: `Teammates whose Slack email matches their ${N} login and whose role can reply.` },
    { q: "Will it post in client channels by itself?", a: "No. A person approves every reply before it's posted." },
  ],
  related: [
    { href: "/for/agencies", label: "For B2B client support" },
    { href: "/for/saas", label: "For software teams" },
    { href: "/docs/slack", label: "Slack setup guide" },
    { href: "/pricing", label: "Pricing" },
  ],
};

export const metadata = pageMetadata({
  title: `Slack support agent with AI | ${N}`,
  description: `An AI support agent for Slack and Slack Connect channels. Suggested replies your team approves in Slack, and investigations in your own GitHub. Free during early access.`,
  path: s.path,
  og: "slack",
});

export default function Page() {
  return <SolutionPage s={s} />;
}
