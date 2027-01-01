"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { PRODUCT } from "@/lib/product";
import { CopyButton } from "@/components/CopyButton";
import { READ_ONLY_SQL } from "@/components/integrations";
import { SaveSecret, useSecrets, type SecretsInfo } from "@/components/secrets";
import { Button, Card, ErrorText } from "@/components/ui";

// "Go deeper" (Easy-Setup-Plan §4.3, §4.5): after going live, each extra is one card with one way
// to do it, plus the developer way folded away.

type Repo = { id: string; fullName: string };

const OWNER_SECRET = "FIXLOOP_DB_OWNER_URL";
const DB_SECRET = "FIXLOOP_DATABASE_URL";

function Done({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-emerald-800">✓ {children}</p>;
}

/** Supabase: sign in, pick a project, done. Shown after Supabase sends the person back. */
function SupabasePicker({ session, onDone }: { session: string; onDone: () => void }) {
  const [projects, setProjects] = useState<Array<{ ref: string; name: string; region: string | null }> | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    let live = true;
    api<{ projects: Array<{ ref: string; name: string; region: string | null }> }>(`/supabase/sessions/${session}/projects`).then(
      (r) => live && setProjects(r.projects),
      (err: unknown) => live && setError(errorMessage(err)),
    );
    return () => {
      live = false;
    };
  }, [session]);

  async function pick(ref: string) {
    setBusy(ref);
    setError("");
    try {
      const out = await api<{ role: string }>(`/supabase/sessions/${session}/connect`, { method: "POST", body: { ref } });
      setDone(out.role);
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  if (done) return <Done>Connected. {PRODUCT.name} reads your database with its own read-only login ({done}). Checking it works now.</Done>;
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
      <p className="font-medium">Which Supabase project is your app&apos;s database?</p>
      {!projects && !error && <p className="text-sm text-zinc-600">Loading your projects…</p>}
      {projects?.length === 0 && <p className="text-sm text-zinc-600">No projects in this Supabase account.</p>}
      {projects?.map((p) => (
        <div key={p.ref} className="flex items-center justify-between gap-3 rounded-md bg-white p-3">
          <span>
            <span className="font-medium">{p.name}</span> <span className="text-sm text-zinc-500">{p.region}</span>
          </span>
          <Button disabled={!!busy} onClick={() => pick(p.ref)}>
            {busy === p.ref ? "Connecting…" : "Use this one"}
          </Button>
        </div>
      ))}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

function DbJob({ repo, info, onChange }: { repo: Repo; info: SecretsInfo; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const job = info.dbSetup;
  const ownerSaved = !!info.saved?.includes(OWNER_SECRET);

  async function start() {
    setBusy(true);
    setError("");
    try {
      await api(`/github/repositories/${repo.id}/db-setup`, { method: "POST", body: {} });
      onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (job?.state === "working" || job?.state === "saving") return <p className="text-sm text-zinc-700">Making the read-only login in your GitHub… (about a minute)</p>;
  return (
    <div className="flex flex-col gap-2">
      {job?.state === "failed" && (
        <div className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          <p className="font-medium">That didn&apos;t work</p>
          <p>{job.error}</p>
          <p className="mt-1">The saved address was deleted. Paste it again to retry.</p>
        </div>
      )}
      {ownerSaved && (
        <div>
          <Button disabled={busy} onClick={start}>
            {busy ? "Starting…" : "Make the read-only login"}
          </Button>
        </div>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

export function DatabaseCard({ repo, supabaseSession }: { repo: Repo; supabaseSession: string | null }) {
  const secrets = useSecrets(repo.id, 5000);
  const info = secrets.data;
  const [sbError, setSbError] = useState("");
  const connected = !!info?.saved?.includes(DB_SECRET);
  const job = info?.dbSetup;

  async function supabase() {
    setSbError("");
    try {
      const { url } = await api<{ url: string }>("/supabase/start", { method: "POST", body: { repositoryId: repo.id } });
      window.location.href = url;
    } catch (err) {
      setSbError(errorMessage(err));
    }
  }

  return (
    <Card title="Answers about orders and accounts" id="database">
      <div className="flex flex-col gap-4">
        <p className="text-sm text-zinc-600">
          {PRODUCT.name} looks up the customer&apos;s order or payment in your database before suggesting an answer. It gets its own login that can only read, never change anything.
        </p>
        {connected && <Done>Your database is connected{job?.state === "done" && job.role ? ` (read-only login ${job.role})` : ""}.</Done>}
        {supabaseSession && supabaseSession !== "error" && <SupabasePicker session={supabaseSession} onDone={secrets.reload} />}
        {supabaseSession === "error" && <ErrorText>Supabase didn&apos;t connect. Try again.</ErrorText>}

        {info && !info.canWrite && (
          <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
            To do this from here, accept the new “Secrets” permission for the {PRODUCT.name} app on GitHub (GitHub emails the account owner), then reload. Or use the developer way below.
          </p>
        )}

        {info?.canWrite && info.supabase && (
          <div className="flex flex-col gap-2">
            <p className="font-medium">On Supabase?</p>
            <div>
              <Button onClick={supabase}>{connected ? "Connect another Supabase project" : "Connect Supabase"}</Button>
            </div>
            <p className="text-xs text-zinc-500">You sign in to Supabase and pick the project. We create the read-only login and save it straight into your GitHub.</p>
            <ErrorText>{sbError}</ErrorText>
          </div>
        )}

        {info?.canWrite && (
          <div className="flex flex-col gap-2">
            <p className="font-medium">{info.supabase ? "Any other Postgres: paste the address once" : "Paste your database address once"}</p>
            <p className="text-sm text-zinc-600">
              Use the main (owner) address from your host&apos;s dashboard. A job in your own GitHub uses it once to make a read-only login, then the address is deleted. It never reaches our servers unlocked.
            </p>
            <SaveSecret repo={repo} name={OWNER_SECRET} info={info} label="Database owner address" placeholder="postgresql://postgres:…@…:5432/postgres" onSaved={secrets.reload} />
            <DbJob repo={repo} info={info} onChange={secrets.reload} />
          </div>
        )}

        <details>
          <summary className="cursor-pointer text-sm font-medium text-zinc-700">The developer way (SQL)</summary>
          <div className="relative mt-2">
            <pre className="overflow-auto rounded-md bg-zinc-900 p-3 text-xs text-zinc-100">{READ_ONLY_SQL}</pre>
            <CopyButton text={READ_ONLY_SQL} className="absolute right-2 top-2" />
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            Then save the new login&apos;s address as <code>{DB_SECRET}</code> <CopyButton text={DB_SECRET} /> in {repo.fullName}&apos;s GitHub secrets.
          </p>
        </details>
        <ErrorText>{secrets.error}</ErrorText>
      </div>
    </Card>
  );
}

export function FixesCard({ repo }: { repo: Repo }) {
  return (
    <Card title="Let it open fixes as pull requests" id="fixes">
      <div className="flex flex-col gap-3 text-sm text-zinc-700">
        <p>When a problem is in your code, {PRODUCT.name} can write the fix and open it for your developer to review. Nothing is merged without them.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            <a href={`https://github.com/${repo.fullName}/settings/actions`} target="_blank" rel="noreferrer" className="font-medium underline">
              Open {repo.fullName}&apos;s Actions settings ↗
            </a>
          </li>
          <li>Scroll to “Workflow permissions”.</li>
          <li>Tick the box below, then click Save.</li>
        </ol>
        <div aria-hidden className="w-fit rounded-md border border-zinc-300 bg-zinc-50 p-3 font-sans text-[13px] text-zinc-800 shadow-sm">
          <p className="mb-2 font-semibold">Workflow permissions</p>
          <p className="flex items-center gap-2">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-blue-600 text-[10px] text-white">✓</span>
            Allow GitHub Actions to create and approve pull requests
          </p>
          <span className="mt-3 inline-block rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white">Save</span>
        </div>
        <p className="text-xs text-zinc-500">Greyed out? Your GitHub organization blocks it: an org owner turns it on in the organization&apos;s Actions settings first.</p>
      </div>
    </Card>
  );
}

const LOG_KEYS: Array<{ name: string; label: string; placeholder: string; where: string }> = [
  { name: "SENTRY_AUTH_TOKEN", label: "Sentry token", placeholder: "sntrys_…", where: "Sentry → Settings → Auth Tokens (read access)" },
  { name: "DATADOG_API_KEY", label: "Datadog API key", placeholder: "…", where: "Datadog → Organization Settings → API Keys" },
  { name: "DATADOG_APP_KEY", label: "Datadog application key", placeholder: "…", where: "Datadog → Organization Settings → Application Keys (logs read)" },
  { name: "LOKI_TOKEN", label: "Grafana Loki token", placeholder: "glc_…", where: "Grafana Cloud → Access Policies (logs:read)" },
];

const LOGS_YAML = `logs:
  sentry:
    org: your-org
    projects: [your-project]
  # datadog:
  #   site: datadoghq.com`;

export function LogsCard({ repo }: { repo: Repo }) {
  const secrets = useSecrets(repo.id);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Card title="Read your error logs" id="logs">
      <div className="flex flex-col gap-3 text-sm text-zinc-700">
        <p>With a read-only key, {PRODUCT.name} checks your errors around the time a customer wrote in. Pick the tool you use:</p>
        <div className="flex flex-wrap gap-2">
          {LOG_KEYS.map((k) => (
            <Button key={k.name} variant={open === k.name ? "primary" : "secondary"} onClick={() => setOpen(open === k.name ? null : k.name)}>
              {k.label}
              {secrets.data?.saved?.includes(k.name) ? " ✓" : ""}
            </Button>
          ))}
        </div>
        {LOG_KEYS.filter((k) => k.name === open).map((k) => (
          <div key={k.name} className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-3">
            <p className="text-xs text-zinc-500">Where to get it: {k.where}</p>
            <SaveSecret repo={repo} name={k.name} info={secrets.data} label={k.label} placeholder={k.placeholder} onSaved={secrets.reload} />
          </div>
        ))}
        <details>
          <summary className="cursor-pointer font-medium">One line for your developer</summary>
          <p className="mt-1 text-xs text-zinc-500">
            They add which project to search to <code>.fixloop.yml</code> in {repo.fullName}:
          </p>
          <div className="relative mt-1">
            <pre className="overflow-auto rounded-md bg-zinc-900 p-3 text-xs text-zinc-100">{LOGS_YAML}</pre>
            <CopyButton text={LOGS_YAML} className="absolute right-2 top-2" />
          </div>
        </details>
        <ErrorText>{secrets.error}</ErrorText>
      </div>
    </Card>
  );
}

export function LinksCard() {
  const item = (href: string, title: string, text: string) => (
    <Link href={href} className="flex flex-col rounded-md border border-zinc-200 p-3 hover:border-zinc-400">
      <span className="font-medium">{title} →</span>
      <span className="text-sm text-zinc-600">{text}</span>
    </Link>
  );
  return (
    <Card title="More">
      <div className="grid gap-2 sm:grid-cols-2">
        {item("/integrations#trackers", "Send bugs to your tracker", "Jira, Linear or GitHub Issues, with the customer's words and the diagnosis.")}
        {item("/settings#members", "Invite your team", "Teammates approve answers from the inbox or the team group.")}
        {item("/integrations#telegram", "Team group alerts", "Get new issues and approvals in a Telegram group.")}
        {item("/knowledge", "Teach it more", "Add answers, files or your website to Knowledge.")}
      </div>
    </Card>
  );
}
