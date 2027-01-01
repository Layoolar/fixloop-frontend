import { type Solution, SolutionPage } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";

const N = PRODUCT.name;

// Facts: docs/whatsapp (src/content/docs.tsx) and fixloop-api Roadmap §1–2.
const s: Solution = {
  path: "/whatsapp",
  name: "WhatsApp support",
  title: "An AI support agent for WhatsApp",
  intro: (
    <p>
      Your customers message you on WhatsApp. {N} suggests the answer from your website and files, finds the cause of account and bug issues, and your team approves every
      reply before it&apos;s sent.
    </p>
  ),
  blocksTitle: "WhatsApp support without a new phone or app",
  blocks: [
    { title: "No Meta setup", text: `Start on ${N}'s WhatsApp number today. Share your support link or QR code and customers reach your team.` },
    { title: "Answers in minutes", text: "Suggested replies come from your website, files and FAQs. Account and bug questions are investigated in your own GitHub." },
    { title: "Knows who's writing", text: "The customer's phone number tells you who they are. Set their company once and every chat lands in the right place." },
    { title: "Respects WhatsApp's rules", text: "Replies go out within WhatsApp's 24-hour window, and the issue page shows the time left. Later drafts go to your team instead." },
  ],
  stepsTitle: "Live on WhatsApp in about 5 minutes",
  steps: [
    { title: "Sign up", text: "Create your workspace with your company name." },
    { title: "Turn on WhatsApp", text: "One click. You get a support link and a QR code." },
    { title: "Add your website", text: "Import your pages or files so answers start from your own words." },
    { title: "Share the link", text: "Put it on your site, app and emails. Approve the first draft and you're live." },
  ],
  faq: [
    { q: "Do I need a WhatsApp Business account?", a: `No. You start on ${N}'s WhatsApp number through your own support link. Connecting your own number is planned.` },
    { q: "Will the AI reply to customers by itself?", a: "No. A person approves every reply. You can turn on a short “we got your message” note, or use listen-only mode." },
    { q: "Can I use WhatsApp groups?", a: "Not on this number: each customer writes one-to-one. For a group per client, use Telegram or Slack." },
    { q: "What if a customer writes after 24 hours?", a: "WhatsApp only allows free-form replies within 24 hours of the customer's last message. After that, the draft goes to your team to reply another way." },
  ],
  related: [
    { href: "/telegram", label: "Telegram support" },
    { href: "/slack", label: "Slack support" },
    { href: "/docs/whatsapp", label: "WhatsApp setup guide" },
    { href: "/pricing", label: "Pricing" },
  ],
};

export const metadata = pageMetadata({
  title: `WhatsApp AI support agent | ${N}`,
  description: `Answer customers on WhatsApp with AI-suggested replies your team approves. No Meta setup: start with a support link in about 5 minutes. Free during early access.`,
  path: s.path,
  og: "whatsapp",
});

export default function Page() {
  return <SolutionPage s={s} />;
}
