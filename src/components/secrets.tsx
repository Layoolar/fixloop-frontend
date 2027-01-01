"use client";

import { useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { PRODUCT } from "@/lib/product";
import { sealForGitHub } from "@/lib/seal";
import { CopyButton } from "@/components/CopyButton";
import { Button, ErrorText, inputClass } from "@/components/ui";
import { ANTHROPIC_KEYS_URL, githubSecretUrl } from "@/components/setup";

// Save to GitHub from the browser (Easy-Setup-Plan §4.1–4.2): the browser locks the value with the
// repository's public key; our API only relays the locked bytes. Without the optional Secrets
// permission, the person is sent to GitHub's own secret page with the name ready to copy.

export interface SecretsInfo {
  canWrite: boolean;
  publicKey: { keyId: string; key: string } | null;
  saved: string[] | null;
  secretsPageUrl?: string;
  /** The latest "make a read-only login" job (database without SQL). */
  dbSetup?: DbSetup | null;
  /** "Connect Supabase" is available on this server. */
  supabase?: boolean;
}

export interface DbSetup {
  taskId: string;
  state: "working" | "saving" | "done" | "failed";
  role: string | null;
  schemas: string[];
  checks: Array<{ name: string; ok: boolean; detail: string }>;
  error: string | null;
  finishedAt: string | null;
}

export function useSecrets(repoId: string, intervalMs = 0) {
  return useApi<SecretsInfo>(`/github/repositories/${repoId}/secrets`, intervalMs);
}

/** A paste box that locks the value in this browser and saves it into the repo's GitHub secrets. */
export function SaveSecret({
  repo,
  name,
  info,
  label,
  placeholder,
  onSaved,
}: {
  repo: { id: string; fullName: string };
  name: string;
  info: SecretsInfo | null;
  label: string;
  placeholder: string;
  onSaved: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const saved = !!info?.saved?.includes(name);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const value = String(new FormData(form).get("value") ?? "").trim();
    if (!value || !info?.publicKey) return;
    setBusy(true);
    setError("");
    try {
      const encryptedValue = await sealForGitHub(info.publicKey.key, value);
      form.reset();
      await api(`/github/repositories/${repo.id}/secrets/${name}`, { method: "PUT", body: { encryptedValue, keyId: info.publicKey.keyId } });
      setDone(true);
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!info) return <p className="text-sm text-zinc-500">Checking your GitHub…</p>;
  if (!info.canWrite) {
    return (
      <div className="flex flex-col gap-1 text-sm text-zinc-700">
        <p>
          <a href={info.secretsPageUrl ?? githubSecretUrl(repo.fullName)} target="_blank" rel="noreferrer" className="font-medium underline">
            Open GitHub&apos;s secret page ↗
          </a>
          . Name: <code className="rounded bg-zinc-100 px-1">{name}</code> <CopyButton text={name} />. Paste it as the value, then click “Add secret”.
        </p>
      </div>
    );
  }
  return (
    <form onSubmit={save} className="flex flex-col gap-2">
      <label htmlFor={`secret-${name}`} className="text-sm font-medium">
        {label} {(saved || done) && <span className="font-normal text-emerald-700">✓ Saved in your GitHub</span>}
      </label>
      <div className="flex flex-wrap gap-2">
        <input id={`secret-${name}`} name="value" type="password" autoComplete="off" spellCheck={false} placeholder={saved ? "Paste a new one to replace it" : placeholder} className={`${inputClass} min-w-64 flex-1`} required maxLength={20000} />
        <Button type="submit" className="px-4 py-2 text-base" disabled={busy}>
          {busy ? "Saving…" : saved || done ? "Replace" : "Save to GitHub"}
        </Button>
      </div>
      <p className="text-xs text-zinc-500">Your browser locks it with {repo.fullName}&apos;s own GitHub lock before sending. {PRODUCT.name} can&apos;t read it.</p>
      <ErrorText>{error}</ErrorText>
    </form>
  );
}

type Choice = "own_key" | "subscription" | "trial";

export interface TrialStatus {
  offered: boolean;
  available: boolean;
  active: boolean;
  daysLeft: number | null;
  usedTokens: number;
  limitTokens: number;
  ended: "time" | "tokens" | null;
}

/** The Claude step with the trial option wired to the server (shown only when this server offers it). */
export function ClaudeStep({ repo }: { repo: { id: string; fullName: string } }) {
  const trial = useApi<TrialStatus>("/workspace/trial");
  if (!trial.data) return trial.error ? <ClaudeChoice repo={repo} /> : <p className="text-sm text-zinc-500">Checking…</p>;
  const t = trial.data;
  return (
    <div className="flex flex-col gap-2">
      {t.ended && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          Your trial has ended{t.ended === "tokens" ? " (its Claude allowance is used up)" : ""}. Add your own Claude key below to keep going.
        </p>
      )}
      <ClaudeChoice
        repo={repo}
        trial={
          t.offered && !t.ended
            ? {
                available: true,
                active: t.active,
                daysLeft: t.daysLeft,
                onUse: async () => {
                  await api("/workspace/trial", { method: "POST", body: { repositoryId: repo.id } });
                  trial.reload();
                },
              }
            : undefined
        }
      />
    </div>
  );
}

/** The Claude step: your own API key (default), our Claude for the trial, or your subscription (advanced). */
export function ClaudeChoice({ repo, trial }: { repo: { id: string; fullName: string }; trial?: { available: boolean; daysLeft: number | null; onUse: () => Promise<void>; active: boolean } }) {
  const secrets = useSecrets(repo.id);
  const info = secrets.data;
  const saved = info?.saved ?? [];
  const [choice, setChoice] = useState<Choice>(trial?.active ? "trial" : saved.includes("CLAUDE_CODE_OAUTH_TOKEN") && !saved.includes("ANTHROPIC_API_KEY") ? "subscription" : "own_key");
  const [trialError, setTrialError] = useState("");
  const [trialBusy, setTrialBusy] = useState(false);
  const has = saved.includes("ANTHROPIC_API_KEY") || saved.includes("CLAUDE_CODE_OAUTH_TOKEN") || !!trial?.active;

  const option = (value: Choice, title: string, text: string) => (
    <label className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${choice === value ? "border-brand bg-brand-soft ring-1 ring-brand" : "border-line"}`}>
      <input type="radio" name="claude" className="mt-1" checked={choice === value} onChange={() => setChoice(value)} />
      <span>
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-zinc-600">{text}</span>
      </span>
    </label>
  );

  return (
    <div className="flex flex-col gap-3">
      <p className="font-medium">
        2. Give {PRODUCT.name} a Claude key {has && <span className="font-normal text-emerald-700">✓ Done</span>}
      </p>
      <div className="flex flex-col gap-2">
        {trial?.available && option("trial", `Use ${PRODUCT.name}'s Claude for your trial`, `Nothing to create. Free for ${trial.daysLeft ?? 14} more days; trial jobs send your code and data to Claude through our account.`)}
        {option("own_key", "Your own Claude API key (recommended)", "Pay Anthropic directly. Your code and data go to Claude under your own account.")}
        {option("subscription", "Your Claude subscription (advanced)", "Use a Claude Pro or Max plan. Needs a terminal once.")}
      </div>

      {choice === "trial" && trial && (
        <div className="flex flex-col gap-2 rounded-lg border border-line p-3 text-sm">
          {trial.active ? (
            <p className="text-emerald-800">✓ Trial Claude is on for {repo.fullName}. Add your own key before the trial ends to keep going.</p>
          ) : (
            <>
              <p className="text-zinc-700">We save a short-lived pass into your GitHub. It only works for {PRODUCT.name} jobs and stops when the trial ends.</p>
              <div>
                <Button
                  disabled={trialBusy}
                  onClick={async () => {
                    setTrialBusy(true);
                    setTrialError("");
                    try {
                      await trial.onUse();
                      secrets.reload();
                    } catch (err) {
                      setTrialError(errorMessage(err));
                    } finally {
                      setTrialBusy(false);
                    }
                  }}
                >
                  {trialBusy ? "Turning on…" : "Use trial Claude"}
                </Button>
              </div>
              <ErrorText>{trialError}</ErrorText>
            </>
          )}
        </div>
      )}

      {choice === "own_key" && (
        <div className="flex flex-col gap-3 rounded-lg border border-line p-3">
          <p className="text-sm text-zinc-700">
            <a href={ANTHROPIC_KEYS_URL} target="_blank" rel="noreferrer" className="font-medium underline">
              Open Anthropic&apos;s key page ↗
            </a>
            , click “Create Key”, copy it and paste it here.
          </p>
          <SaveSecret repo={repo} name="ANTHROPIC_API_KEY" info={info} label="Anthropic API key" placeholder="sk-ant-…" onSaved={secrets.reload} />
        </div>
      )}

      {choice === "subscription" && (
        <div className="flex flex-col gap-3 rounded-lg border border-line p-3">
          <p className="text-sm text-zinc-700">
            On a computer with Claude Code, run <code className="rounded bg-zinc-100 px-1">claude setup-token</code> <CopyButton text="claude setup-token" />, sign in, and paste the token it prints.
          </p>
          <SaveSecret repo={repo} name="CLAUDE_CODE_OAUTH_TOKEN" info={info} label="Claude subscription token" placeholder="sk-ant-oat…" onSaved={secrets.reload} />
        </div>
      )}
      <ErrorText>{secrets.error}</ErrorText>
    </div>
  );
}
