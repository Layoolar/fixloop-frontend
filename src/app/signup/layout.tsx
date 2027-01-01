import type { ReactNode } from "react";
import { PRODUCT } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: `Sign up | ${PRODUCT.name}`,
  description: `Create a ${PRODUCT.name} workspace, connect a GitHub repo and a support channel, and get your first issue investigated.`,
  path: "/signup",
});

export default function SignupLayout({ children }: { children: ReactNode }) {
  return children;
}
