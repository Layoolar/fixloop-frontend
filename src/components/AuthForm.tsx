"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { api, errorMessage, ROLE_LABEL, type Role } from "@/lib/api";
import { PRODUCT } from "@/lib/product";
import { Logo } from "./Logo";
import { Button, ErrorText, inputClass, labelClass } from "./ui";

/**
 * Shared sign-up / log-in form. On success it goes to ?next= (same-site paths only),
 * Setup for a new workspace, or the overview.
 */
export function AuthForm({ mode, invite = null }: { mode: "login" | "signup"; invite?: string | null }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [inviteInfo, setInviteInfo] = useState<{ workspaceName: string; role?: string; purpose?: string | null } | null>(null);
  const [inviteError, setInviteError] = useState("");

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
    <div className="grid min-h-dvh flex-1 bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <main className="flex flex-col px-6 py-6 sm:px-10">
        <Link href="/" className="self-start rounded-lg">
          <Logo />
        </Link>
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center gap-7 py-10">
          <div>
            <h1 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.025em] text-ink">{heading}</h1>
            <p className="mt-2 text-[15px] text-zinc-600">
              {mode === "signup" && !joining ? "Free during early access. No card needed." : mode === "login" ? "Welcome back." : PRODUCT.tagline}
            </p>
            {joining && inviteInfo?.role && (
              <p className="mt-2 rounded-lg bg-brand-soft px-3 py-2 text-sm text-ink">
                {inviteInfo.purpose === "handoff"
                  ? `About 3 minutes, no terminal. You join as a Developer and see only the technical steps.`
                  : `You join as ${ROLE_LABEL[inviteInfo.role as Role] ?? inviteInfo.role}.`}
              </p>
            )}
          </div>
          {inviteError && <ErrorText>{inviteError}</ErrorText>}
          <form onSubmit={submit} className="flex flex-col gap-4">
            {mode === "signup" && !invite && (
              <label className={labelClass}>
                Company name
                <input name="workspaceName" required maxLength={100} autoComplete="organization" className={`${inputClass} min-h-11`} placeholder="Acme Ltd" />
              </label>
            )}
            <label className={labelClass}>
              Work email
              <input name="email" type="email" required autoComplete="email" className={`${inputClass} min-h-11`} placeholder="you@company.com" />
            </label>
            <label className={labelClass}>
              Password
              <input
                name="password"
                type="password"
                required
                minLength={mode === "signup" ? 10 : 1}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                className={`${inputClass} min-h-11`}
                aria-describedby={mode === "signup" ? "pw-hint" : undefined}
              />
              {mode === "signup" && (
                <span id="pw-hint" className="text-xs font-normal text-zinc-500">
                  At least 10 characters.
                </span>
              )}
            </label>
            <ErrorText>{error}</ErrorText>
            <Button type="submit" size="lg" className="mt-1 w-full" disabled={busy || (!!joining && !!inviteError)}>
              {busy ? "Please wait…" : joining ? "Join workspace" : mode === "signup" ? "Create workspace" : "Log in"}
            </Button>
          </form>
          <p className="text-sm text-zinc-600">
            {mode === "signup" ? (
              <>
                Already have an account?{" "}
                <Link className="font-medium text-brand hover:underline" href="/login">
                  Log in
                </Link>
              </>
            ) : (
              <>
                New here?{" "}
                <Link className="font-medium text-brand hover:underline" href="/signup">
                  Create a workspace
                </Link>
              </>
            )}
            {" · "}
            <Link className="font-medium text-brand hover:underline" href="/docs">
              How it works
            </Link>
          </p>
        </div>
      </main>
      <AuthShowcase />
    </div>
  );
}

/** The right half on large screens: what happens after you sign up. A picture, not live data. */
function AuthShowcase() {
  return (
    <aside aria-hidden="true" className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-center">
      <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:40px_40px]" />
      <div className="relative mx-auto w-full max-w-[460px]">
        <p className="font-display text-[34px] leading-[1.08] font-semibold tracking-[-0.025em]">Customers ask. You check the answer. Done.</p>
        <div className="mt-9 flex flex-col gap-3 rounded-2xl bg-white p-5 text-ink shadow-window">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-full bg-accent-soft text-xs font-semibold text-[#b93a12]">AO</span>
            <div>
              <p className="text-sm font-semibold">Ada · WhatsApp</p>
              <p className="text-xs text-zinc-500">just now</p>
            </div>
          </div>
          <p className="max-w-[85%] rounded-2xl rounded-bl-md bg-zinc-100 px-3.5 py-2.5 text-[15px] leading-snug">Hi, I paid for order 1042 but it still says pending. Where is it?</p>
          <div className="rounded-xl border border-[#ffc9b5] p-3.5 ring-4 ring-accent/10">
            <p className="text-xs font-semibold text-[#b93a12]">Suggested answer</p>
            <p className="mt-1 text-[15px] leading-snug">Thanks Ada. Your payment went through. The order is being packed and ships tomorrow.</p>
            <div className="mt-3 flex gap-2 text-sm font-semibold">
              <span className="rounded-lg bg-brand px-3 py-1.5 text-white">Approve &amp; send</span>
              <span className="rounded-lg bg-zinc-100 px-3 py-1.5">Edit</span>
            </div>
          </div>
        </div>
        <ul className="mt-9 flex flex-col gap-3 text-[15px] text-zinc-300">
          <li className="flex gap-2.5"><span className="text-[#ffb59c]">✓</span> WhatsApp, Telegram, Slack or your helpdesk</li>
          <li className="flex gap-2.5"><span className="text-[#ffb59c]">✓</span> Answers from your website and files in minutes</li>
          <li className="flex gap-2.5"><span className="text-[#ffb59c]">✓</span> A person approves every reply</li>
        </ul>
      </div>
    </aside>
  );
}
