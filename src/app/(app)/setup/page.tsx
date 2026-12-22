"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { api, errorMessage, type Repo, type Task } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { useMe } from "@/components/AppShell";
import { Badge, Button, Card, ErrorText, Spinner, inputClass } from "@/components/ui";

interface Integrations {
  telegram: Array<{ id: string; botUsername: string; status: string }>;
  github: Array<{ id: string; accountLogin: string; accountType: string; status: string }>;
}
interface ReposResponse {
  repositories: Repo[];
  workflowFile: string;
  workflowTemplate: string;
}

const GITHUB_MESSAGES: Record<string, string> = {
  connected: "GitHub connected.",
  requested: "Installation requested. An organization admin must approve it on GitHub.",
  installation_not_yours: "That installation isn't accessible to your GitHub account.",
  linked_elsewhere: "That installation is already linked to another workspace.",
  state_invalid: "The install link expired. Start again.",
};

/** Result banner after the GitHub install redirect (?github=connected|requested|error&reason=). */
function GitHubNotice() {
  const q = useSearchParams();
  const gh = q.get("github");
  if (!gh) return null;
  const text = GITHUB_MESSAGES[gh === "error" ? (q.get("reason") ?? "") : gh] ?? (gh === "error" ? "GitHub connection failed. Try again." : "");
  if (!text) return null;
  return <p className={`rounded-md px-3 py-2 text-sm ${gh === "error" ? "bg-red-50 text-red-700" : "bg-blue-50 text-blue-800"}`}>{text}</p>;
}

export default function SetupPage() {
  const me = useMe();
  const integ = useApi<Integrations>("/integrations");
  const repoQuery = useApi<ReposResponse>("/github/repositories");
  const [actionError, setError] = useState("");
  const integrations = integ.data;
  const repos = repoQuery.data;
  const error = actionError || integ.error || repoQuery.error;

  const load = async () => {
    integ.reload();
    repoQuery.reload();
  };

  if (!integrations || !repos) return error ? <ErrorText>{error}</ErrorText> : <Spinner />;
  const tgConnected = integrations.telegram.some((t) => t.status === "active");
  const ghConnected = integrations.github.some((g) => g.status === "active");
  const home = repos.repositories.find((r) => r.isInvestigationHome);

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <h1 className="text-xl font-semibold">Setup</h1>
      <Suspense fallback={null}>
        <GitHubNotice />
      </Suspense>
      <ErrorText>{error}</ErrorText>

      <Card title="1. Connect Telegram" actions={<Badge value={tgConnected ? "present" : "missing"} label={tgConnected ? "connected" : "not connected"} />}>
        <TelegramStep integrations={integrations} onChange={load} />
      </Card>

      <Card title="2. Connect GitHub" actions={<Badge value={ghConnected ? "present" : "missing"} label={ghConnected ? "connected" : "not connected"} />}>
        <GitHubStep integrations={integrations} onChange={load} />
      </Card>

      <Card title="3. Describe your repositories" actions={<Badge value={home ? "present" : "missing"} label={home ? `home: ${home.fullName}` : "no investigation home"} />}>
        {repos.repositories.length === 0 ? (
          <p className="text-sm text-zinc-500">Connect GitHub first. Repositories you grant access to appear here.</p>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-zinc-500">
              One line per repo helps triage pick the right one. The <b>investigation home</b> (usually your backend) is the only repo that gets the database secret.
            </p>
            {repos.repositories.map((r) => (
              <RepoRow key={r.id} repo={r} onChange={load} />
            ))}
          </div>
        )}
      </Card>

      <Card title="4. Add the workflow and secrets in GitHub">
        <WorkflowStep template={repos.workflowTemplate} file={repos.workflowFile} />
      </Card>

      {me?.role === "owner" && (
        <Card title="Automation">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              defaultChecked={me.workspace.autoInvestigate}
              onChange={(e) => api("/workspace", { method: "PATCH", body: { autoInvestigate: e.target.checked } }).catch((err) => setError(errorMessage(err)))}
            />
            Start an investigation automatically when triage says one is needed
          </label>
        </Card>
      )}
    </div>
  );
}

function TelegramStep({ integrations, onChange }: { integrations: Integrations; onChange: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const active = integrations.telegram.filter((t) => t.status !== "removed");

  async function connect(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const token = String(new FormData(form).get("botToken") ?? "").trim();
    setBusy(true);
    setError("");
    try {
      await api("/integrations/telegram", { method: "POST", body: { botToken: token } });
      form.reset();
      await onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      {active.map((t) => (
        <div key={t.id} className="flex items-center justify-between">
          <span>
            @{t.botUsername} <Badge value={t.status === "active" ? "present" : "missing"} label={t.status} />
          </span>
          <Button
            variant="danger"
            onClick={async () => {
              if (!window.confirm(`Disconnect @${t.botUsername}? New messages will stop arriving.`)) return;
              await api(`/integrations/telegram/${t.id}`, { method: "DELETE" }).catch((err) => setError(errorMessage(err)));
              await onChange();
            }}
          >
            Disconnect
          </Button>
        </div>
      ))}
      {active.length === 0 && (
        <form onSubmit={connect} className="flex flex-col gap-2">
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

function GitHubStep({ integrations, onChange }: { integrations: Integrations; onChange: () => Promise<void> }) {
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
                if (!window.confirm(`Disconnect ${g.accountLogin}? Running jobs are cancelled.`)) return;
                await api(`/github/installations/${g.id}`, { method: "DELETE" }).catch((err) => setError(errorMessage(err)));
                await onChange();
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

function RepoRow({ repo, onChange }: { repo: Repo; onChange: () => Promise<void> }) {
  const [description, setDescription] = useState(repo.description ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [test, setTest] = useState<Task | null>(null);

  async function run(label: string, fn: () => Promise<unknown>) {
    setBusy(label);
    setError("");
    try {
      await fn();
      await onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  // Poll a running connection test until it finishes.
  useEffect(() => {
    if (!test || !["created", "dispatched", "running"].includes(test.state)) return;
    const t = setTimeout(async () => {
      const res = await api<{ task: Task }>(`/tasks/${test.id}`).catch(() => null);
      if (res) setTest(res.task);
    }, 4000);
    return () => clearTimeout(t);
  }, [test]);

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
          {["created", "dispatched", "running"].includes(test.state) && <p className="text-zinc-500">Connection test running in GitHub Actions…</p>}
          {(test.state === "failed" || test.state === "expired") && <ErrorText>{test.failureSummary ?? test.failureCategory}</ErrorText>}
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

function WorkflowStep({ template, file }: { template: string; file: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-3 text-sm">
      <ol className="list-decimal space-y-1 pl-5 text-zinc-600">
        <li>
          Save this file as <code>{file}</code> on the default branch of each enabled repo.
        </li>
        <li>
          Add the secret <code>ANTHROPIC_API_KEY</code> (an organization secret covers every repo). Fixloop never sees it.
        </li>
        <li>
          In the investigation-home repo only, add <code>FIXLOOP_DATABASE_URL</code>: a <b>read-only</b> Postgres user.
        </li>
        <li>
          For fix jobs: Settings → Actions → General → enable <b>Allow GitHub Actions to create and approve pull requests</b>.
        </li>
        <li>Click <b>Test connection</b> on a repo above.</li>
      </ol>
      <div className="relative">
        <pre className="max-h-80 overflow-auto rounded-md bg-zinc-900 p-3 text-xs text-zinc-100">{template}</pre>
        <Button
          variant="secondary"
          className="absolute right-2 top-2"
          onClick={async () => {
            await navigator.clipboard.writeText(template);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </div>
  );
}
