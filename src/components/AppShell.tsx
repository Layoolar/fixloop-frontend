"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useState, type ComponentType, type ReactNode, type SVGProps } from "react";
import { api, ROLE_LABEL, type Me, type Overview } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { PRODUCT } from "@/lib/product";
import { Logo } from "./Logo";
import {
  IconBook,
  IconChart,
  IconClients,
  IconClose,
  IconInbox,
  IconJobs,
  IconKnowledge,
  IconLogout,
  IconMenu,
  IconOverview,
  IconPlug,
  IconRocket,
  IconSettings,
  IconSystems,
} from "./icons";
import { Avatar, Spinner } from "./ui";

const MeContext = createContext<Me | null>(null);
export const useMe = () => useContext(MeContext);

type Icon = ComponentType<SVGProps<SVGSVGElement>>;
type NavItem = { href: string; label: string; icon: Icon; count?: "needsYou" };

const GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "Support",
    items: [
      { href: "/overview", label: "Overview", icon: IconOverview },
      { href: "/inbox", label: "Inbox", icon: IconInbox, count: "needsYou" },
      { href: "/clients", label: "Clients", icon: IconClients },
      { href: "/jobs", label: "Jobs", icon: IconJobs },
    ],
  },
  {
    title: "What it knows",
    items: [
      { href: "/knowledge", label: "Knowledge", icon: IconKnowledge },
      { href: "/systems", label: "Systems", icon: IconSystems },
      { href: "/integrations", label: "Integrations", icon: IconPlug },
    ],
  },
  {
    title: "Workspace",
    items: [
      { href: "/setup", label: "Setup", icon: IconRocket },
      { href: "/settings", label: "Settings", icon: IconSettings },
    ],
  },
];

// Issue pages belong to the inbox.
const isActive = (pathname: string, href: string) => pathname.startsWith(href) || (href === "/inbox" && pathname.startsWith("/issues"));

function NavLink({ item, active, count, onNavigate }: { item: NavItem; active: boolean; count?: number; onNavigate?: () => void }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`group flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-[14.5px] font-medium transition-colors ${
        active ? "bg-white text-ink shadow-card ring-1 ring-line" : "text-zinc-600 hover:bg-zinc-200/60 hover:text-ink"
      }`}
    >
      <Icon className={active ? "text-brand" : "text-zinc-400 group-hover:text-zinc-600"} />
      <span className="flex-1">{item.label}</span>
      {count ? (
        <span className="min-w-5 rounded-full bg-accent px-1.5 text-center text-xs leading-5 font-semibold text-white">
          {count}
          <span className="sr-only"> need you</span>
        </span>
      ) : null}
    </Link>
  );
}

function Sidebar({ me, needsYou, setupDone, onNavigate, logout }: { me: Me | null; needsYou: number; setupDone: boolean | null; onNavigate?: () => void; logout: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col gap-6 px-3 py-4">
      <Link href="/overview" onClick={onNavigate} className="flex items-center gap-2 self-start rounded-lg px-2 py-1">
        <Logo />
      </Link>

      {setupDone === false && !pathname.startsWith("/setup") && !pathname.startsWith("/overview") && (
        <Link href="/setup" onClick={onNavigate} className="mx-1 rounded-xl bg-ink p-3.5 text-white hover:bg-ink-2">
          <p className="text-sm font-semibold">Finish setup</p>
          <p className="mt-0.5 text-xs text-zinc-300">Connect a channel to start answering customers.</p>
          <p className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#ffb59c]">
            Continue <span aria-hidden="true">→</span>
          </p>
        </Link>
      )}

      <nav aria-label="App" className="flex flex-1 flex-col gap-5">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <p className="px-2.5 pb-1.5 text-xs font-medium text-zinc-500">{g.title}</p>
            <ul className="flex flex-col gap-0.5">
              {g.items.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} active={isActive(pathname, item.href)} count={item.count === "needsYou" ? needsYou : undefined} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </div>
        ))}
        {me?.staff && (
          <div>
            <p className="px-2.5 pb-1.5 text-xs font-medium text-zinc-500">Staff</p>
            <NavLink item={{ href: "/internal/funnel", label: "Setup funnel", icon: IconChart }} active={pathname.startsWith("/internal")} onNavigate={onNavigate} />
          </div>
        )}
      </nav>

      <div className="flex flex-col gap-1 border-t border-line pt-3">
        <Link href="/docs" className="flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-[14.5px] font-medium text-zinc-600 hover:bg-zinc-200/60 hover:text-ink">
          <IconBook className="text-zinc-400" /> Docs
        </Link>
        {me && (
          <div className="mt-1 flex items-center gap-2.5 rounded-lg px-2 py-2">
            <Avatar name={me.workspace.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{me.workspace.name}</p>
              <p className="truncate text-xs text-zinc-500">
                {ROLE_LABEL[me.role]} · {me.user.name ?? me.user.email}
              </p>
            </div>
            <button onClick={logout} className="grid size-9 place-items-center rounded-md text-zinc-500 hover:bg-zinc-200/60 hover:text-ink" title="Log out">
              <IconLogout />
              <span className="sr-only">Log out</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Signed-in frame: loads the session once, shows the sidebar. A 401 sends the user to /login. */
export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: me } = useApi<Me>("/me");
  const { data: overview } = useApi<Overview>("/workspace/overview", 30000);
  const [open, setOpen] = useState(false);
  const needsYou = overview ? (overview.issues.open ?? 0) + (overview.issues.awaiting_approval ?? 0) : 0;
  const setupDone = overview ? overview.setupComplete : null;

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => undefined);
    router.push("/login");
  }

  const sidebar = (onNavigate?: () => void) => <Sidebar me={me} needsYou={needsYou} setupDone={setupDone} onNavigate={onNavigate} logout={logout} />;

  return (
    <MeContext.Provider value={me}>
      <div className="flex min-h-full flex-1">
        {/* Desktop: fixed sidebar. */}
        <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 overflow-y-auto border-r border-line bg-[#f1f1f3] lg:block">{sidebar()}</aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Small screens: top bar with a menu button. */}
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white/90 px-4 py-2.5 backdrop-blur lg:hidden">
            <Link href="/overview" aria-label={`${PRODUCT.name} overview`}>
              <Logo />
            </Link>
            <button onClick={() => setOpen(true)} className="relative grid size-11 place-items-center rounded-lg text-ink hover:bg-zinc-100" aria-label="Open menu" aria-expanded={open}>
              <IconMenu width={22} height={22} />
              {needsYou > 0 && <span className="absolute top-2 right-2 size-2.5 rounded-full bg-accent ring-2 ring-white" aria-hidden="true" />}
            </button>
          </header>

          {open && (
            <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
              <button className="absolute inset-0 bg-ink/40" aria-label="Close menu" onClick={() => setOpen(false)} />
              <aside className="absolute inset-y-0 left-0 w-[280px] overflow-y-auto bg-[#f1f1f3] shadow-window">
                <button onClick={() => setOpen(false)} className="absolute top-3 right-3 grid size-10 place-items-center rounded-lg text-zinc-600 hover:bg-zinc-200" aria-label="Close menu">
                  <IconClose />
                </button>
                {sidebar(() => setOpen(false))}
              </aside>
            </div>
          )}

          <main className="mx-auto w-full max-w-[1120px] flex-1 px-5 py-7 sm:px-8 lg:py-9">{me ? children : <Spinner />}</main>
        </div>
      </div>
    </MeContext.Provider>
  );
}
