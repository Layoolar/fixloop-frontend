import { AuthForm } from "@/components/AuthForm";
import { PRODUCT } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: `Log in | ${PRODUCT.name}`,
  description: `Log in to your ${PRODUCT.name} workspace.`,
  path: "/login",
  index: false,
});

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
