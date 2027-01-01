"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { api, errorMessage, ROLE_LABEL, type Role } from "@/lib/api";
import { PRODUCT } from "@/lib/product";
import { Button, ErrorText, inputClass } from "./ui";

/**
 * Shared sign-up / log-in form. On success it goes to ?next= (same-site paths only),
 * Setup for a new workspace, or the overview.
 */
export function AuthForm({ mode, invite = null }: { mode: "login" | "signup"; invite?: string | null }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [inviteInfo, setInviteInfo] = useState<{ workspaceName: string; role?: string; purpose?: string | null } | null>(null);
  const [inviteError, setInviteError] = useState("");
  const [query, setQuery] = useState("");

  // Switching between log in and sign up keeps where the person was going (e.g. connecting a shop).
  useEffect(() => {
    const next = new URLSearchParams(window.location.search).get("next");
    if (next) void Promise.resolve().then(() => setQuery(`?next=${encodeURIComponent(next)}`));
  }, []);

  useEffect(() => {
    if (!invite) return;
    let cancelled = false;
    api<{ workspaceName: string; role?: string; purpose?: string | null }>(`/auth/invites/${encodeURIComponent(invite)}`).then(
      (info) => !cancelled && setInviteInfo(info),
      (err) => !cancelled && setInviteError(errorMessage(err)),
    );
    return () => {
      cancelled = true;
    };
  }, [invite]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      if (mode === "signup") {
        await api("/auth/signup", {
          method: "POST",
          body: invite
            ? { email: form.get("email"), password: form.get("password"), inviteToken: invite }
            : { email: form.get("email"), password: form.get("password"), workspaceName: form.get("workspaceName") },
        });
      } else {
        await api("/auth/login", { method: "POST", body: { email: form.get("email"), password: form.get("password") } });
      }
      const next = new URLSearchParams(window.location.search).get("next");
      // Only local paths, never another origin.
      window.location.assign(next && next.startsWith("/") && !next.startsWith("//") ? next : mode === "signup" && !invite ? "/setup" : "/overview");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  const joining = mode === "signup" && invite;
  const heading = joining
    ? inviteInfo
      ? inviteInfo.purpose === "handoff"
        ? `Help ${inviteInfo.workspaceName} connect their app`
        : `Join ${inviteInfo.workspaceName} on ${PRODUCT.name}`
      : `Join a ${PRODUCT.name} workspace`
    : mode === "signup"
      ? `Create your ${PRODUCT.name} workspace`
      : `Log in to ${PRODUCT.name}`;

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">{heading}</h1>
        <p className="mt-1 text-sm text-zinc-500">{PRODUCT.tagline}</p>
        {joining && inviteInfo?.role && (
          <p className="mt-1 text-sm text-zinc-600">
            {inviteInfo.purpose === "handoff"
              ? `About 3 minutes, no terminal. You join as a Developer and see only the technical steps.`
              : `You join as ${ROLE_LABEL[inviteInfo.role as Role] ?? inviteInfo.role}.`}
          </p>
        )}
      </div>
      {inviteError && <ErrorText>{inviteError}</ErrorText>}
      <form onSubmit={submit} className="flex flex-col gap-3">
        {mode === "signup" && !invite && (
          <label className="flex flex-col gap-1 text-sm">
            Company name
            <input name="workspaceName" required maxLength={100} autoComplete="organization" className={inputClass} placeholder="Acme Ltd" />
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm">
          Email
          <input name="email" type="email" required autoComplete="email" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={mode === "signup" ? 10 : 1}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            className={inputClass}
          />
        </label>
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy || (!!joining && !!inviteError)}>
          {busy ? "Please wait…" : joining ? "Join workspace" : mode === "signup" ? "Create workspace" : "Log in"}
        </Button>
      </form>
      <p className="text-sm text-zinc-500">
        {mode === "signup" ? (
          <>
            Already have an account? <Link className="text-zinc-900 underline" href={`/login${query}`}>Log in</Link>
          </>
        ) : (
          <>
            New here? <Link className="text-zinc-900 underline" href={`/signup${query}`}>Create a workspace</Link>
          </>
        )}
        {" · "}
        <Link className="text-zinc-900 underline" href="/docs">
          How it works
        </Link>
      </p>
    </main>
  );
}
