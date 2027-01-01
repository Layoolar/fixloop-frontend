"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import { api, ROLE_LABEL, type Me } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { PRODUCT } from "@/lib/product";
import { Spinner } from "./ui";

const MeContext = createContext<Me | null>(null);
export const useMe = () => useContext(MeContext);

const NAV = [
  { href: "/overview", label: "Overview" },
  { href: "/inbox", label: "Inbox" },
  { href: "/clients", label: "Clients" },
  { href: "/jobs", label: "Jobs" },
  { href: "/systems", label: "Systems" },
  { href: "/knowledge", label: "Knowledge" },
  { href: "/integrations", label: "Integrations" },
  { href: "/settings", label: "Settings" },
  { href: "/setup", label: "Setup" },
];

/** Signed-in frame: loads the session once, shows navigation. A 401 sends the user to /login. */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: me } = useApi<Me>("/me");

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => undefined);
    router.push("/login");
  }

  return (
    <MeContext.Provider value={me}>
      <div className="flex min-h-full flex-1 flex-col">
        <header className="border-b border-zinc-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3">
            <Link href="/overview" className="font-semibold">
              {PRODUCT.name}
            </Link>
            <nav className="flex gap-4 text-sm">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className={pathname.startsWith(n.href) ? "font-medium text-zinc-900" : "text-zinc-500 hover:text-zinc-900"}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-3 text-sm text-zinc-500">
              {me?.staff && (
                <Link href="/internal/funnel" className="hover:text-zinc-900">
                  Funnel
                </Link>
              )}
              <Link href="/docs" className="hover:text-zinc-900">
                Docs
              </Link>
              {me && (
                <span>
                  {me.workspace.name} <span className="text-zinc-400">· {ROLE_LABEL[me.role]}</span>
                </span>
              )}
              <button onClick={logout} className="hover:text-zinc-900">
                Log out
              </button>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-6">{me ? children : <Spinner />}</main>
      </div>
    </MeContext.Provider>
  );
}
