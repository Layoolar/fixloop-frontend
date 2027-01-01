// Social profiles for the public footer and the Organization data.
// Each one shows only once its NEXT_PUBLIC_SOCIAL_* value is set (at build time).
// Next.js only inlines NEXT_PUBLIC_ values written out in full, so keep each process.env line as is.

const ALL = [
  { key: "whatsapp", label: "WhatsApp", url: process.env.NEXT_PUBLIC_SOCIAL_WHATSAPP },
  { key: "telegram", label: "Telegram", url: process.env.NEXT_PUBLIC_SOCIAL_TELEGRAM },
  { key: "x", label: "X (Twitter)", url: process.env.NEXT_PUBLIC_SOCIAL_X },
  { key: "linkedin", label: "LinkedIn", url: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN },
  { key: "tiktok", label: "TikTok", url: process.env.NEXT_PUBLIC_SOCIAL_TIKTOK },
  { key: "instagram", label: "Instagram", url: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM },
  { key: "youtube", label: "YouTube", url: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE },
  { key: "facebook", label: "Facebook", url: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK },
  { key: "github", label: "GitHub", url: process.env.NEXT_PUBLIC_SOCIAL_GITHUB },
] as const;

export type Social = { key: string; label: string; url: string };

/** Only https links count, so a typo can't put a broken or unsafe link on the site. */
export const SOCIALS: Social[] = ALL.filter((s): s is (typeof ALL)[number] & { url: string } => typeof s.url === "string" && /^https:\/\/\S+$/.test(s.url.trim())).map(
  (s) => ({ key: s.key, label: s.label, url: s.url.trim() }),
);
