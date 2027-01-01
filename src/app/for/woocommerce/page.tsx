import { type Solution, SolutionPage } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";

const N = PRODUCT.name;

// Facts: docs/woocommerce (src/content/docs.tsx) and the plugin's readme.txt (fixloop-wordpress).
const s: Solution = {
  path: "/for/woocommerce",
  name: "WooCommerce",
  title: "Order questions, answered from your WooCommerce shop",
  intro: (
    <p>
      “Where is my order?” gets the real status and tracking, after {N} checks that the customer owns the order. Product, shipping and returns questions are answered from
      your own shop. You approve every reply.
    </p>
  ),
  blocksTitle: "Support that knows your shop",
  blocks: [
    { title: "Order status and tracking", text: "The customer gives the order number and their email or phone. If they match, the reply has the status, items and tracking." },
    { title: "Products and stock", text: "Prices, stock and details come from your products. Edits reach your answers within a few minutes." },
    { title: "Your own policies", text: "Pick the pages it may use, such as shipping, returns and FAQ. Answers follow what they say." },
    { title: "A chat box on your shop", text: "Customers write on your site and see your reply there, even if they come back later. Add WhatsApp and Telegram buttons if you use them." },
  ],
  stepsTitle: "One plugin, no developer",
  steps: [
    { title: "Sign up", text: "Create your workspace and choose “I use WooCommerce”." },
    { title: "Install the plugin", text: "Add it in WordPress like any other plugin, and activate it." },
    { title: "Click Connect", text: "Approve your shop. Products and pages are read by themselves, and the chat box appears." },
    { title: "Try it", text: "Ask a question on your shop, then approve the suggested reply in your inbox." },
  ],
  faq: [
    { q: "Can a customer see someone else's order?", a: "An order is looked up only when the customer gives its number and the matching billing email or phone. After a few wrong tries on one order, lookups for it stop for an hour." },
    { q: "What does it read from an order?", a: "The status, dates, items, shipping method, tracking and total. Never the address or payment details." },
    { q: "Can it change orders or refund them?", a: "No. The plugin only reads. Refunds and changes stay with your team." },
    { q: "Will it reply to customers by itself?", a: "No. A person approves every answer. Only a short “we got your message” note is automatic, and you can turn it off." },
    { q: "What does my shop need?", a: "WooCommerce 8.0 or newer and an https:// address. You don't need GitHub, a developer or an AI key." },
  ],
  related: [
    { href: "/docs/woocommerce", label: "WooCommerce setup guide" },
    { href: "/whatsapp", label: "WhatsApp support" },
    { href: "/security", label: "Security" },
    { href: "/pricing", label: "Pricing" },
  ],
};

export const metadata = pageMetadata({
  title: `WooCommerce AI support: order status and chat | ${N}`,
  description: `Answer “where is my order?”, stock and returns questions from your own WooCommerce shop. One plugin, a chat box, and you approve every reply.`,
  path: s.path,
  og: "woocommerce",
});

export default function Page() {
  return <SolutionPage s={s} />;
}
