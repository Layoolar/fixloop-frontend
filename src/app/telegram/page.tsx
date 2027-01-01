import { type Solution, SolutionPage } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";

const N = PRODUCT.name;

// Facts: docs/getting-started and Checklist Phases 13–16 (shared bot, group links, team group buttons, acknowledgement).
const s: Solution = {
  path: "/telegram",
  name: "Telegram support",
  title: "An AI support bot for Telegram",
  intro: (
    <p>
      Answer customers in Telegram chats and client groups. {N} suggests each reply, finds the cause of account and bug issues, and your team approves from the app or a
      Telegram team group.
    </p>
  ),
  blocksTitle: "Telegram support that fits how you already work",
  blocks: [
    { title: "No bot to build", text: `Use ${N}'s shared bot with nothing to create, or connect your own bot for your own name and picture.` },
    { title: "A group per client", text: "Link each client's group with a one-time link. Messages from each group stay with that client." },
    { title: "Approve from Telegram", text: "Drafts arrive in your team group with Approve, Edit and Discard buttons, following each teammate's role." },
    { title: "Instant acknowledgement", text: "Customers can get a short “we got this” note right away, with your own text, or none per client." },
  ],
  stepsTitle: "Live on Telegram in minutes",
  steps: [
    { title: "Sign up", text: "Create your workspace." },
    { title: "Pick the shared bot", text: "Or your own bot. You get a customer link to share." },
    { title: "Link your groups", text: "One link per client group, plus your team group for approvals." },
    { title: "Approve the first draft", text: "Answers come from your website and files; deeper ones from your GitHub." },
  ],
  faq: [
    { q: "Do I need to create a Telegram bot?", a: `No. The shared ${N} bot works with nothing to create. You can switch to your own bot later.` },
    { q: "Does it work in group chats?", a: "Yes. Link each client's group once, and add your team group to approve drafts with buttons." },
    { q: "Will it answer in groups by itself?", a: "No. A person approves every reply. An instant “we got this” note is optional." },
  ],
  related: [
    { href: "/for/agencies", label: "For B2B client support" },
    { href: "/whatsapp", label: "WhatsApp support" },
    { href: "/docs/getting-started", label: "Getting started" },
    { href: "/pricing", label: "Pricing" },
  ],
};

export const metadata = pageMetadata({
  title: `Telegram support bot with AI | ${N}`,
  description: `An AI support bot for Telegram chats and client groups. Suggested replies your team approves from a Telegram team group. No bot to build. Free during early access.`,
  path: s.path,
  og: "telegram",
});

export default function Page() {
  return <SolutionPage s={s} />;
}
