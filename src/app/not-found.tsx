import Link from "next/link";
import { darkButton, lightButton, PublicPage, wrap } from "@/components/site";

export const metadata = { title: "Page not found | Chattaloop", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <PublicPage
      hero={
        <div className={`${wrap} pt-10 pb-20 lg:pt-16 lg:pb-24`}>
          <p className="text-xl font-medium">404</p>
          <h1 className="mt-2 text-[clamp(2.25rem,4.4vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.035em]">This page doesn&apos;t exist</h1>
          <p className="mt-5 max-w-[560px] text-xl">The link may be old or mistyped. These will get you back on track:</p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link href="/" className={darkButton}>
              Home
            </Link>
            <Link href="/docs" className={lightButton}>
              Docs
            </Link>
            <Link href="/signup" className={lightButton}>
              Sign up
            </Link>
          </div>
        </div>
      }
    />
  );
}
