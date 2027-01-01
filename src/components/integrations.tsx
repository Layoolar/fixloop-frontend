"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api, errorMessage, type Client, type GroupLink, type Integrations, type Repo, type Task } from "@/lib/api";
import { CopyButton } from "./CopyButton";
import { Badge, Button, ErrorText, inputClass } from "./ui";

/** Telegram: use the Fixloop bot (no BotFather) or your own, then connect groups and share the customer link. */
export function TelegramPanel({ integrations, onChange }: { integrations: Integrations; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showOwn, setShowOwn] = useState(!integrations.sharedBot);
  const bots = integrations.telegram.filter((t) => t.status !== "removed");
  const active = bots.find((t) => t.status === "active");

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function connectOwn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const token = String(new FormData(form).get("botToken") ?? "").trim();
    await run(async () => {
      await api("/integrations/telegram", { method: "POST", body: { botToken: token } });
      form.reset();
    });
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      {bots.map((t) => (
        <div key={t.id} className="flex items-center justify-between">
          <span>
            @{t.botUsername} {t.kind === "shared" && <span className="text-zinc-400">(Fixloop bot)</span>}{" "}
            <Badge value={t.status === "active" ? "present" : "missing"} label={t.status} />
          </span>
          <Button
            variant="danger"
            onClick={async () => {
              if (!window.confirm(`Disconnect @${t.botUsername}? New messages will stop arriving.`)) return;
              await run(() => api(`/integrations/telegram/${t.id}`, { method: "DELETE" }));
            }}
          >
            Disconnect
          </Button>
        </div>
      ))}

      {active?.startLink && (
        <div className="flex flex-col gap-1 rounded border border-zinc-200 p-3">
          <span className="font-medium">Customer link</span>
          <span className="text-zinc-500">Put this on your site or app. Anyone who opens it can message your support team.</span>
          <div className="flex items-center gap-2">
            <code className="truncate">{active.startLink}</code>
            <CopyButton text={active.startLink} />
            <button
              type="button"
              className="text-xs text-zinc-500 underline"
              onClick={() => {
                if (window.confirm("Make a new link? The old link stops working; chats already started keep working.")) {
                  void run(() => api(`/integrations/telegram/${active.id}/start-link`, { method: "POST", body: {} }));
                }
              }}
            >
              New link
            </button>
          </div>
        </div>
      )}

      {active && <GroupLinker botId={active.id} />}

      {!active && integrations.sharedBot && (
        <div className="flex flex-col gap-2">
          <p className="text-zinc-500">
            Use <b>@{integrations.sharedBot.username}</b>, the Fixloop bot. Nothing to create: add it to your client groups and share your customer link.
          </p>
          <div>
            <Button disabled={busy} onClick={() => run(() => api("/integrations/telegram/shared", { method: "POST", body: {} }))}>
              {busy ? "Connecting…" : "Use the Fixloop bot"}
            </Button>
          </div>
          {!showOwn && (
            <button type="button" className="self-start text-xs text-zinc-500 underline" onClick={() => setShowOwn(true)}>
              Use your own bot instead (your name and picture)
            </button>
          )}
        </div>
      )}

      {!active && showOwn && (
        <form onSubmit={connectOwn} className="flex flex-col gap-2">
          <p className="text-zinc-500">
            Create a bot with <b>@BotFather</b> (<code>/newbot</code>) and paste its token. For group chats, also run <code>/setprivacy</code> → Disable.
          </p>
          <div className="flex gap-2">
            <input name="botToken" required placeholder="123456789:AA…" className={inputClass} autoComplete="off" />
            <Button type="submit" disabled={busy}>
              {busy ? "Connecting…" : "Connect"}
            </Button>
          </div>
        </form>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

/** Makes a one-time link that adds the bot to a group and ties the group to a client (or marks it as the team group). */
function GroupLinker({ botId }: { botId: string }) {
  const [clients, setClients] = useState<Client[]>([]);
  const [target, setTarget] = useState("");
  const [link, setLink] = useState<GroupLink | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ clients: Client[] }>("/directory/clients").then((r) => setClients(r.clients), () => setClients([]));
  }, []);

  async function create() {
    setError("");
    try {
      const body = target === "team" ? { audience: "internal" } : target ? { clientId: target } : {};
      setLink(await api<GroupLink>(`/integrations/telegram/${botId}/group-links`, { method: "POST", body }));
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded border border-zinc-200 p-3">
      <span className="font-medium">Connect a group</span>
      <div className="flex gap-2">
        <select value={target} onChange={(e) => { setTarget(e.target.value); setLink(null); }} className={inputClass}>
          <option value="">A customer group (choose the client later)</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              Client: {c.name}
            </option>
          ))}
          <option value="team">Your own team&apos;s group</option>
        </select>
        <Button variant="secondary" onClick={create}>
          Make link
        </Button>
      </div>
      {link && (
        <div className="flex flex-col gap-1 text-zinc-600">
          <a href={link.url} target="_blank" rel="noreferrer" className="font-medium text-blue-700 underline">
            Add the bot to a group
          </a>
          <span>
            Bot already in the group? Post this there: <code>{link.command}</code> <CopyButton text={link.command} />
          </span>
          <span className="text-xs text-zinc-400">Works once, for 24 hours.</span>
        </div>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

/** GitHub App installations: install, refresh repos, disconnect. */
export function GitHubPanel({ integrations, onChange }: { integrations: Integrations; onChange: () => void }) {
  const [error, setError] = useState("");
  const installs = integrations.github.filter((g) => g.status !== "removed");

  async function install() {
    try {
      const { url } = await api<{ url: string }>("/github/install-url");
      window.location.assign(url);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="text-zinc-500">
        The app can start workflows and read run and PR status. It has <b>no access to your code</b> (no Contents permission). Code is read only inside your own GitHub Actions.
      </p>
      {installs.map((g) => (
        <div key={g.id} className="flex items-center justify-between">
          <span>
            {g.accountLogin} <span className="text-zinc-400">({g.accountType})</span> <Badge value={g.status === "active" ? "present" : "missing"} label={g.status} />
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => api(`/github/installations/${g.id}/sync`, { method: "POST" }).then(onChange, (err) => setError(errorMessage(err)))}>
              Refresh repos
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                if (!window.confirm(`Disconnect ${g.accountLogin}? Running jobs are cancelled and its repos are disabled.`)) return;
                await api(`/github/installations/${g.id}`, { method: "DELETE" }).catch((err) => setError(errorMessage(err)));
                onChange();
              }}
            >
              Disconnect
            </Button>
          </div>
        </div>
      ))}
      <div>
        <Button variant={installs.length ? "secondary" : "primary"} onClick={install}>
          {installs.length ? "Add another account or repos" : "Install the GitHub App"}
        </Button>
      </div>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

const RUNNING = ["created", "dispatched", "running"];

/** One repository: description, investigation home, enabled, workflow check, connection test. */
export function RepoRow({ repo, onChange }: { repo: Repo; onChange: () => void }) {
  const [description, setDescription] = useState(repo.description ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [test, setTest] = useState<Task | null>(null);

  async function run(label: string, fn: () => Promise<unknown>) {
    setBusy(label);
    setError("");
    try {
      await fn();
      onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  // Poll a running connection test until it finishes.
  useEffect(() => {
    if (!test || !RUNNING.includes(test.state)) return;
    const t = setTimeout(async () => {
      const res = await api<{ task: Task }>(`/tasks/${test.id}`).catch(() => null);
      if (res) {
        setTest(res.task);
        if (!RUNNING.includes(res.task.state)) onChange();
      }
    }, 4000);
    return () => clearTimeout(t);
  }, [test, onChange]);

  const checks = (test?.state === "completed" ? (test.result as { checks?: Array<{ name: string; ok: boolean; detail: string }> } | null)?.checks : null) ?? null;

  return (
    <div className={`rounded-md border p-3 ${repo.enabled ? "border-zinc-200" : "border-zinc-100 opacity-60"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">{repo.fullName}</span>
          <Badge value={repo.workflowStatus} label={`workflow ${repo.workflowStatus}`} />
        </div>
        <div className="flex items-center gap-3 text-sm">
          <label className="flex items-center gap-1">
            <input type="radio" name="investigation-home" checked={repo.isInvestigationHome} disabled={!repo.enabled} onChange={() => run("home", () => api(`/github/repositories/${repo.id}`, { method: "PATCH", body: { isInvestigationHome: true } }))} />
            Investigation home
          </label>
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={repo.enabled} onChange={(e) => run("enabled", () => api(`/github/repositories/${repo.id}`, { method: "PATCH", body: { enabled: e.target.checked } }))} />
            Enabled
          </label>
        </div>
      </div>
      <div className="mt-2 flex gap-2">
        <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} placeholder="e.g. Node API: orders, payments, users" className={inputClass} />
        <Button variant="secondary" disabled={!!busy || description === (repo.description ?? "")} onClick={() => run("save", () => api(`/github/repositories/${repo.id}`, { method: "PATCH", body: { description: description.trim() || null } }))}>
          Save
        </Button>
      </div>
      <div className="mt-2 flex gap-2">
        <Button variant="ghost" disabled={!!busy} onClick={() => run("check", () => api(`/github/repositories/${repo.id}/check`, { method: "POST" }))}>
          {busy === "check" ? "Checking…" : "Check workflow file"}
        </Button>
        <Button
          variant="ghost"
          disabled={!!busy || !repo.enabled}
          onClick={() =>
            run("test", async () => {
              const res = await api<{ task: Task }>(`/github/repositories/${repo.id}/test`, { method: "POST" });
              setTest(res.task);
            })
          }
        >
          {busy === "test" ? "Starting…" : "Test connection"}
        </Button>
      </div>
      {test && (
        <div className="mt-2 rounded bg-zinc-50 p-2 text-sm">
          {RUNNING.includes(test.state) && <p className="text-zinc-500">Connection test running in GitHub Actions (usually 1–3 minutes)…</p>}
          {(test.state === "failed" || test.state === "expired") && <FailureBox task={test} />}
          {checks && (
            <ul className="flex flex-col gap-1">
              {checks.map((c) => (
                <li key={c.name}>
                  {c.ok ? "✅" : "⚠️"} <b>{c.name}</b>: {c.detail}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

/** A failed job: what happened and what to do about it. */
export function FailureBox({ task }: { task: Task }) {
  const help = task.failureHelp;
  return (
    <div className="flex flex-col gap-1 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
      <p className="font-medium">{help?.title ?? task.failureCategory?.replace(/_/g, " ") ?? "Failed"}</p>
      {task.failureSummary && <p className="whitespace-pre-wrap text-red-700">{task.failureSummary}</p>}
      {help && <p className="text-zinc-700">{help.fix}</p>}
      <div className="flex flex-wrap items-center gap-3">
        {help?.copy && (
          <span className="flex items-center gap-1">
            <code className="rounded bg-white px-1.5 py-0.5 text-xs text-zinc-800">{help.copy}</code>
            <CopyButton text={help.copy} />
          </span>
        )}
        {task.runUrl && (
          <a className="text-xs text-blue-700 hover:underline" href={task.runUrl} target="_blank" rel="noreferrer">
            Open the run on GitHub ↗
          </a>
        )}
      </div>
    </div>
  );
}

/** The workflow file and the secrets each repo needs. */
export function WorkflowInstructions({ template, file }: { template: string; file: string }) {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <ol className="list-decimal space-y-1 pl-5 text-zinc-600">
        <li>
          Save this file as <code>{file}</code> on the default branch of each enabled repo.
        </li>
        <li>
          Add one Claude secret. We never see it.
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>
              <b>Your Anthropic API key</b> (recommended: you own the spend): save it as <code>ANTHROPIC_API_KEY</code> <CopyButton text="ANTHROPIC_API_KEY" /> (an organization
              secret covers every repo).
            </li>
            <li>
              <b>Or a Claude subscription token</b> <span className="rounded bg-amber-50 px-1 text-xs text-amber-800">needs Anthropic&apos;s approval</span>: run{" "}
              <code>claude setup-token</code> and save the token as <code>CLAUDE_CODE_OAUTH_TOKEN</code> <CopyButton text="CLAUDE_CODE_OAUTH_TOKEN" />. Using it in a paid
              product needs Anthropic&apos;s written approval. Runs count against the usage limits of whoever made the token. It lasts one year.
            </li>
          </ul>
          If both are set, the API key is used.
        </li>
        <li>
          In the investigation-home repo only, add <code>FIXLOOP_DATABASE_URL</code> <CopyButton text="FIXLOOP_DATABASE_URL" />: a <b>read-only</b> Postgres user (SQL below).
        </li>
        <li>
          For fix jobs: Settings → Actions → General → enable <b>Allow GitHub Actions to create and approve pull requests</b>.
        </li>
        <li>Click <b>Test connection</b> on the investigation home.</li>
      </ol>
      <div className="relative">
        <pre className="max-h-80 overflow-auto rounded-md bg-zinc-900 p-3 text-xs text-zinc-100">{template}</pre>
        <CopyButton text={template} className="absolute right-2 top-2" />
      </div>
      <details>
        <summary className="cursor-pointer font-medium text-zinc-700">SQL for a read-only Postgres user</summary>
        <div className="relative mt-2">
          <pre className="overflow-auto rounded-md bg-zinc-900 p-3 text-xs text-zinc-100">{READ_ONLY_SQL}</pre>
          <CopyButton text={READ_ONLY_SQL} className="absolute right-2 top-2" />
        </div>
        <p className="mt-1 text-xs text-zinc-500">Replace the password and the database name. Use SSL. GitHub-hosted runners must be able to reach the database.</p>
      </details>
    </div>
  );
}

export const READ_ONLY_SQL = `CREATE ROLE support_readonly LOGIN PASSWORD 'change-me-long-random';
GRANT CONNECT ON DATABASE your_db TO support_readonly;
GRANT USAGE ON SCHEMA public TO support_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO support_readonly;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO support_readonly;
ALTER ROLE support_readonly SET default_transaction_read_only = on;
ALTER ROLE support_readonly SET statement_timeout = '10s';`;
