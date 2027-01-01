import type { Metadata } from "next";
import type { ReactNode } from "react";

// Shared progress links are private: keep them out of search engines.
export const metadata: Metadata = { title: "Setup progress", robots: { index: false, follow: false } };

export default function ProgressLayout({ children }: { children: ReactNode }) {
  return children;
}
