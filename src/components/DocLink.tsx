"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** A docs menu link that marks the page you're on. */
export function DocLink({ href, children }: { href: string; children: ReactNode }) {
  const active = usePathname() === href;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`-ml-px block border-l py-1.5 pl-3.5 text-[15px] ${active ? "border-brand font-medium text-brand" : "border-transparent text-zinc-600 hover:border-zinc-400 hover:text-ink"}`}
    >
      {children}
    </Link>
  );
}
