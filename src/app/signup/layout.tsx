import type { ReactNode } from "react";
import { PRODUCT } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: `Sign up | ${PRODUCT.name}`,
  description: `Create a free ${PRODUCT.name} workspace. Connect WhatsApp, Telegram or Slack and get suggested answers from your website in about 5 minutes. Free during early access.`,
  og: "signup",
  path: "/signup",
});

export default function SignupLayout({ children }: { children: ReactNode }) {
  return children;
}
