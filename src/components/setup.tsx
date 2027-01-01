"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { api, errorMessage, type Repo, type SetupAction } from "@/lib/api";
import { PRODUCT } from "@/lib/product";
import { Button, ErrorText } from "@/components/ui";

// Easy setup (Easy-Setup-Plan §2–§4): plain words, one main button, technical details folded away.

export const ANTHROPIC_KEYS_URL = "https://console.anthropic.com/settings/keys";
export const CLAUDE_SECRET = "ANTHROPIC_API_KEY";

export const githubSecretUrl = (fullName: string) => `https://github.com/${fullName}/settings/secrets/actions/new`;
export const githubActionsSettingsUrl = (fullName: string) => `https://github.com/${fullName}/settings/actions`;

export async function openGitHubInstall(setError: (e: string) => void) {
  try {
    const { url } = await api<{ url: string }>("/github/install-url");
    window.location.assign(url);
  } catch (err) {
    setError(errorMessage(err));
  }
}

const LABELS: Record<SetupAction, string> = {
  connect_channel: "Choose a channel",
  add_knowledge: `Teach ${PRODUCT.name}`,
  test_message: "Send a test question",
  install_github: "Connect GitHub",
  choose_home: "Choose the main app",
  run_test: "Check now",
  add_helper_file: "Add the helper file to GitHub",
  add_claude_key: "Add your Claude key",
  add_database: "Connect your database",
  retry: "Try again",
  open_run: "See what happened",
  open_app_settings: "Open GitHub settings",
  open_actions_settings: "Open the GitHub setting",
  reconnect_github: "Connect GitHub again",
  send_to_developer: "Send to my developer",
};

/** The one button for a step or a problem. Where it goes depends on the action. */
export function ActionButton({
  action,
  home,
  accountLogin,
  onGoToStep,
  onChange,
  variant = "primary",
}: {
  action: SetupAction;
  home: (Repo & { helperFileUrl: string | null }) | undefined;
  accountLogin?: string;
  onGoToStep: (key: "telegram" | "knowledge" | "try_it" | "repositories" | "workflow") => void;
  onChange: () => void;
  variant?: "primary" | "secondary";
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const label = LABELS[action];
  const cls = variant === "primary" ? "px-4 py-2 text-base" : "";
  const link = (href: string) => (
    <a href={href} target="_blank" rel="noreferrer" className={`inline-block rounded-md px-4 py-2 text-base font-medium ${variant === "primary" ? "bg-zinc-900 text-white hover:bg-zinc-700" : "border border-zinc-300 bg-white hover:bg-zinc-100"}`}>
      {label} ↗
    </a>
  );
  let el: ReactNode;
  switch (action) {
    case "connect_channel":
      el = <Button variant={variant} className={cls} onClick={() => onGoToStep("telegram")}>{label}</Button>;
      break;
    case "choose_home":
      el = <Button variant={variant} className={cls} onClick={() => onGoToStep("repositories")}>{label}</Button>;
      break;
    case "add_knowledge":
      el = <Button variant={variant} className={cls} onClick={() => onGoToStep("knowledge")}>{label}</Button>;
      break;
    case "test_message":
      el = <Button variant={variant} className={cls} onClick={() => onGoToStep("try_it")}>{label}</Button>;
      break;
    case "install_github":
    case "reconnect_github":
      el = <Button variant={variant} className={cls} onClick={() => openGitHubInstall(setError)}>{label}</Button>;
      break;
    case "add_helper_file":
      el = home?.helperFileUrl ? link(home.helperFileUrl) : <Button variant={variant} className={cls} onClick={() => onGoToStep("workflow")}>{label}</Button>;
      break;
    case "add_claude_key":
      el = home ? link(githubSecretUrl(home.fullName)) : null;
      break;
    case "open_actions_settings":
      el = home ? link(githubActionsSettingsUrl(home.fullName)) : null;
      break;
    case "open_app_settings":
      el = link(accountLogin ? `https://github.com/organizations/${accountLogin}/settings/installations` : "https://github.com/settings/installations");
      break;
    case "run_test":
    case "retry":
      el = home ? (
        <Button
          variant={variant}
          className={cls}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError("");
            try {
              await api(`/github/repositories/${home.id}/test`, { method: "POST" });
              onChange();
            } catch (err) {
              setError(errorMessage(err));
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? "Starting…" : label}
        </Button>
      ) : null;
      break;
    case "open_run":
      el = (
        <Link href="/jobs" className="inline-block rounded-md border border-zinc-300 bg-white px-4 py-2 text-base font-medium hover:bg-zinc-100">
          {label}
        </Link>
      );
      break;
    case "add_database":
      el = (
        <Link href="/docs/read-only-postgres" className="inline-block rounded-md border border-zinc-300 bg-white px-4 py-2 text-base font-medium hover:bg-zinc-100">
          {label}
        </Link>
      );
      break;
    case "send_to_developer":
      el = <SendToDeveloper />;
      break;
  }
  return (
    <div className="flex flex-col gap-2">
      <div>{el}</div>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

/** Until invite links ship (Phase 23): copy a message with the setup link for a developer. */
export function SendToDeveloper() {
  const [copied, setCopied] = useState(false);
  const text = `Could you help me finish setting up ${PRODUCT.name}? It takes about 3 minutes and needs no terminal: ${typeof window === "undefined" ? "" : `${window.location.origin}/setup`}`;
  return (
    <button
      type="button"
      className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-base font-medium hover:bg-zinc-100"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }}
    >
      {copied ? "Message copied. Send it to your developer" : "Send to my developer"}
    </button>
  );
}

/** A problem: what happened, why, and one button (Easy-Setup-Plan §4.4). */
export function ProblemBox({ title, why, children }: { title: string; why?: string; children?: ReactNode }) {
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
      <div>
        <p className="font-semibold text-amber-900">{title}</p>
        {why && <p className="text-sm text-amber-800">{why}</p>}
      </div>
      {children}
    </div>
  );
}

/** "Why we need this" and "Show developer details", folded away by default. */
export function Fold({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group rounded-md text-sm">
      <summary className="cursor-pointer select-none text-zinc-600 hover:text-zinc-900">{label}</summary>
      <div className="mt-2 flex flex-col gap-2 border-l-2 border-zinc-200 pl-3 text-zinc-600">{children}</div>
    </details>
  );
}

/** A drawn picture of what GitHub shows, so people know what to click (Phase 21 picture guide). */
export function GitHubInstallGuide() {
  const screen = "rounded-md border border-zinc-300 bg-white p-3 text-xs shadow-sm";
  return (
    <ol className="grid gap-3 sm:grid-cols-3">
      <li className="flex flex-col gap-2">
        <span className="text-sm font-medium">1. Pick where your code lives</span>
        <div className={screen}>
          <p className="mb-2 font-semibold">Install {PRODUCT.name}</p>
          <p className="rounded bg-zinc-100 px-2 py-1">👤 your-name</p>
          <p className="mt-1 rounded bg-emerald-50 px-2 py-1 ring-2 ring-emerald-500">🏢 your-company ←</p>
        </div>
        <span className="text-xs text-zinc-500">Choose your company (organization) if your code is there. Otherwise choose your own name.</span>
      </li>
      <li className="flex flex-col gap-2">
        <span className="text-sm font-medium">2. Choose which code</span>
        <div className={screen}>
          <p className="rounded bg-emerald-50 px-2 py-1 ring-2 ring-emerald-500">◉ All repositories ←</p>
          <p className="mt-1 rounded px-2 py-1">○ Only select repositories</p>
        </div>
        <span className="text-xs text-zinc-500">“All” is simplest. “Only select” works too: pick your app&apos;s code (at least your backend).</span>
      </li>
      <li className="flex flex-col gap-2">
        <span className="text-sm font-medium">3. Approve</span>
        <div className={screen}>
          <p className="text-zinc-500">Read access to metadata · Read and write access to actions</p>
          <p className="mt-2 inline-block rounded bg-emerald-600 px-2 py-1 font-semibold text-white ring-2 ring-emerald-300">Install ←</p>
        </div>
        <span className="text-xs text-zinc-500">We can start {PRODUCT.name}&apos;s helper. We can&apos;t read your code.</span>
      </li>
    </ol>
  );
}
