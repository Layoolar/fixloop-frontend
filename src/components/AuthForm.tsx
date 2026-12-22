"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/api";
import { PRODUCT } from "@/lib/product";
import { Button, ErrorText, inputClass } from "./ui";

/** Shared sign-up / log-in form. On success it goes to ?next= (same-site paths only) or the inbox. */
export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      if (mode === "signup") {
        await api("/auth/signup", {
          method: "POST",
          body: { email: form.get("email"), password: form.get("password"), workspaceName: form.get("workspaceName") },
        });
      } else {
        await api("/auth/login", { method: "POST", body: { email: form.get("email"), password: form.get("password") } });
      }
      const next = new URLSearchParams(window.location.search).get("next");
      // Only local paths, never another origin.
      window.location.assign(next && next.startsWith("/") && !next.startsWith("//") ? next : mode === "signup" ? "/setup" : "/inbox");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">{mode === "signup" ? `Create your ${PRODUCT.name} workspace` : `Log in to ${PRODUCT.name}`}</h1>
        <p className="mt-1 text-sm text-zinc-500">{PRODUCT.tagline}</p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-3">
        {mode === "signup" && (
          <label className="flex flex-col gap-1 text-sm">
            Workspace name
            <input name="workspaceName" required maxLength={100} className={inputClass} placeholder="Acme support" />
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
        <Button type="submit" disabled={busy}>
          {busy ? "Please wait…" : mode === "signup" ? "Create workspace" : "Log in"}
        </Button>
      </form>
      <p className="text-sm text-zinc-500">
        {mode === "signup" ? (
          <>
            Already have an account? <Link className="text-zinc-900 underline" href="/login">Log in</Link>
          </>
        ) : (
          <>
            New here? <Link className="text-zinc-900 underline" href="/signup">Create a workspace</Link>
          </>
        )}
      </p>
    </main>
  );
}
