// Social images made at build time by src/app/og/[page]/route.tsx. Use the key as `og` in pageMetadata().
export const OG_PAGES: Record<string, { kicker: string; title: string }> = {
  home: { kicker: "AI support agent", title: "Answers your customers. Finds what broke." },
  signup: { kicker: "Free during early access", title: "Start answering customers in about 5 minutes" },
  pricing: { kicker: "Pricing", title: "Free during early access" },
  about: { kicker: "About", title: "Support and engineering, in one loop" },
  contact: { kicker: "Contact", title: "Talk to the team" },
  security: { kicker: "Security", title: "Read-only by design. A person approves every reply." },
  privacy: { kicker: "Privacy policy", title: "What we collect and why" },
  terms: { kicker: "Terms", title: "Terms and acceptable use" },
  whatsapp: { kicker: "WhatsApp", title: "An AI support agent for WhatsApp" },
  telegram: { kicker: "Telegram", title: "An AI support bot for Telegram" },
  slack: { kicker: "Slack", title: "An AI support agent for Slack" },
  saas: { kicker: "For software teams", title: "From a support message to the cause, and a fix" },
  agencies: { kicker: "For B2B client support", title: "One chat group per client, answered fast" },
  woocommerce: { kicker: "WooCommerce", title: "Order questions, answered from your shop" },
};
