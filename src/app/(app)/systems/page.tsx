"use client";

import { useState, type FormEvent } from "react";
import { api, errorMessage, type HubAccess, type ReposResponse, type System } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { CopyButton } from "@/components/CopyButton";
import { Badge, Button, Card, Empty, ErrorText, Spinner, inputClass } from "@/components/ui";

const HUB_HELP: Record<HubAccess, string> = {
  none: "Each repo runs its own job. An investigation can hand over to the next repo (up to 3 hops).",
  github_app: "Your own GitHub App gives one job read access to every repo of the system. Made with: npx fixloop hub-app",
  token: "A fine-grained token gives one job read access to every repo of the system. Saved with: npx fixloop hub-token",
};

/** Systems: a product made of several repos and databases, investigated as one. */
export default function SystemsPage() {
  const systems = useApi<{ systems: System[] }>("/systems");
  const repos = useApi<ReposResponse>("/github/repositories");
  const [openId, setOpenId] = useState<string | null>(null);

  if (!systems.data || !repos.data) {
    const err = systems.error || repos.error;
    return err ? <ErrorText>{err}</ErrorText> : <Spinner />;
  }
  const list = systems.data.systems;
  const allRepos = repos.data.repositories;

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div>
        <h1 className="text-[26px] leading-[1.15] font-semibold tracking-[-0.02em]">Systems</h1>
        <p className="mt-1 text-sm text-zinc-600">
          A system is one product made of several repos and databases, for example a backend, a payments service and a web app. An investigation looks across all of
          them, and a fix can open one pull request in each repo it changes.
        </p>
      </div>

      {list.length === 0 ? (
        <Empty title="No systems yet">With a single repo you don&apos;t need one. Make one below when a product is spread over several repos.</Empty>
      ) : (
        list.map((s) => (
          <SystemCard
            key={s.id}
            system={s}
            repos={allRepos}
            open={openId === s.id}
            onToggle={() => setOpenId(openId === s.id ? null : s.id)}
            onChange={() => systems.reload()}
          />
        ))
      )}

      <NewSystem
        repos={allRepos}
        onCreated={(id) => {
          systems.reload();
          setOpenId(id);
        }}
      />
    </div>
  );
}

function NewSystem({ repos, onCreated }: { repos: ReposResponse["repositories"]; onCreated: (id: string) => void }) {
  const [mode, setMode] = useState<"pick" | "workspace" | "topic">("pick");
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [workspace, setWorkspace] = useState("");
  const [topic, setTopic] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNote("");
    try {
      if (mode === "pick") {
        const { system } = await api<{ system: System }>("/systems", { method: "POST", body: { name, repositoryIds: picked } });
        onCreated(system.id);
      } else {
        const body = mode === "workspace" ? { name, codeWorkspace: workspace } : { name, topic: topic.trim().toLowerCase() };
        const { system, unmatched } = await api<{ system: System; unmatched: string[] }>("/systems/import", { method: "POST", body });
        if (unmatched.length) setNote(`Not connected to Chattaloop yet: ${unmatched.join(", ")}. Add them on the Setup page, then tick them here.`);
        onCreated(system.id);
      }
      setName("");
      setPicked([]);
      setWorkspace("");
      setTopic("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="New system">
      <form onSubmit={submit} className="flex flex-col gap-3 text-sm">
        <input className={inputClass} placeholder="Name, for example Shop" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
        <div className="flex gap-3 text-xs">
          {(
            [
              ["pick", "Tick repos"],
              ["workspace", "From a VS Code workspace file"],
              ["topic", "From a GitHub topic"],
            ] as const
          ).map(([v, label]) => (
            <label key={v} className="flex items-center gap-1">
              <input type="radio" checked={mode === v} onChange={() => setMode(v)} /> {label}
            </label>
          ))}
        </div>
        {mode === "pick" && <RepoTicks repos={repos} value={picked} onChange={setPicked} />}
        {mode === "workspace" && (
          <div className="flex flex-col gap-2">
            <input
              type="file"
              accept=".code-workspace,.json"
              className="text-xs"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setWorkspace(await file.text());
                  if (!name) setName(file.name.replace(/\.code-workspace$/, ""));
                }
              }}
            />
            <textarea
              className={`${inputClass} font-mono text-xs`}
              rows={5}
              placeholder={'Or paste it here: { "folders": [ { "path": "backend" }, { "path": "web" } ] }'}
              value={workspace}
              onChange={(e) => setWorkspace(e.target.value)}
            />
            <p className="text-xs text-zinc-500">Only the folder names are used. Folders are matched to your connected repos by name.</p>
          </div>
        )}
        {mode === "topic" && (
          <div>
            <input className={inputClass} placeholder="GitHub topic, for example shop" value={topic} onChange={(e) => setTopic(e.target.value)} />
            <p className="mt-1 text-xs text-zinc-500">Every connected repo with this topic joins the system.</p>
          </div>
        )}
        <ErrorText>{error}</ErrorText>
        {note && <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">{note}</p>}
        <div>
          <Button type="submit" disabled={busy || !name.trim() || (mode === "pick" && picked.length === 0) || (mode === "workspace" && !workspace.trim()) || (mode === "topic" && !topic.trim())}>
            Create system
          </Button>
        </div>
      </form>
    </Card>
  );
}

function RepoTicks({ repos, value, onChange }: { repos: ReposResponse["repositories"]; value: string[]; onChange: (ids: string[]) => void }) {
  if (repos.length === 0) return <p className="text-xs text-zinc-500">No repos connected yet. Install the GitHub App on the Setup page first.</p>;
  return (
    <ul className="grid gap-1 sm:grid-cols-2">
      {repos.map((r) => (
        <li key={r.id}>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={value.includes(r.id)} onChange={(e) => onChange(e.target.checked ? [...value, r.id] : value.filter((id) => id !== r.id))} />
            <span className="font-mono text-xs">{r.fullName}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

function SystemCard({
  system,
  repos,
  open,
  onToggle,
  onChange,
}: {
  system: System;
  repos: ReposResponse["repositories"];
  open: boolean;
  onToggle: () => void;
  onChange: () => void;
}) {
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);

  async function patch(body: Record<string, unknown>, done = "Saved.") {
    setBusy(true);
    setError("");
    setSaved("");
    try {
      await api(`/systems/${system.id}`, { method: "PATCH", body });
      setSaved(done);
      onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const hub = system.repositories.find((r) => r.id === system.hubRepoId);
  return (
    <Card
      title={system.name}
      actions={
        <>
          <span className="text-xs text-zinc-500">
            {system.repositories.length} repo{system.repositories.length === 1 ? "" : "s"} · {system.databases.length} extra database{system.databases.length === 1 ? "" : "s"}
          </span>
          <Button variant="ghost" onClick={onToggle}>
            {open ? "Close" : "Edit"}
          </Button>
        </>
      }
    >
      {!open ? (
        <div className="flex flex-wrap gap-1">
          {system.repositories.map((r) => (
            <span key={r.id} className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-700">
              {r.fullName}
              {r.id === system.hubRepoId ? " (hub)" : ""}
            </span>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-5 text-sm">
          <ErrorText>{error}</ErrorText>
          {saved && <p className="rounded-md bg-emerald-50 px-3 py-2 text-emerald-800">{saved}</p>}

          <section className="flex flex-col gap-2">
            <h3 className="font-medium">Repos</h3>
            <RepoTicks repos={repos} value={system.repositories.map((r) => r.id)} onChange={(ids) => void patch({ repositoryIds: ids })} />
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="font-medium">Hub repo</h3>
            <p className="text-xs text-zinc-500">The repo whose GitHub Actions run investigations for this system. Its workflow needs the access below.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <select className={inputClass} value={system.hubRepoId ?? ""} disabled={busy} onChange={(e) => void patch({ hubRepoId: e.target.value || null })}>
                <option value="">None</option>
                {system.repositories.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.fullName}
                  </option>
                ))}
              </select>
              <select className={inputClass} value={system.hubAccess} disabled={busy} onChange={(e) => void patch({ hubAccess: e.target.value })}>
                <option value="none">No access to the other repos</option>
                <option value="github_app">Your own GitHub App (recommended)</option>
                <option value="token">A fine-grained token</option>
              </select>
            </div>
            <p className="text-xs text-zinc-500">{HUB_HELP[system.hubAccess]}</p>
            {hub && hub.workflowStatus !== "present" && <p className="text-xs text-amber-700">The hub repo has no Chattaloop workflow yet. Use the workflow file below.</p>}
          </section>

          <Databases system={system} busy={busy} onSave={(databases) => patch({ databases })} />
          <ServiceMap system={system} busy={busy} onSave={(edges) => patch({ serviceMap: { edges } })} />
          <WorkflowFile systemId={system.id} name={system.name} hubAccess={system.hubAccess} />

          <div className="border-t border-line pt-3">
            <Button
              variant="danger"
              disabled={busy}
              onClick={async () => {
                if (!window.confirm(`Delete ${system.name}? Its repos stay connected.`)) return;
                try {
                  await api(`/systems/${system.id}`, { method: "DELETE" });
                  onChange();
                } catch (err) {
                  setError(errorMessage(err));
                }
              }}
            >
              Delete system
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

function Databases({ system, busy, onSave }: { system: System; busy: boolean; onSave: (dbs: Array<{ name: string; description: string | null }>) => Promise<void> }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const current = system.databases.map((d) => ({ name: d.name, description: d.description }));
  const clean = name.trim().toLowerCase();
  const valid = /^[a-z][a-z0-9_]{0,30}$/.test(clean);

  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-medium">Extra databases</h3>
      <p className="text-xs text-zinc-500">
        The main database is the FIXLOOP_DB_URL secret. Each extra one is its own read-only secret in the hub repo, saved with{" "}
        <code className="rounded bg-zinc-100 px-1">npx fixloop database --name NAME --system &quot;{system.name}&quot;</code>. Chattaloop never sees the connection.
      </p>
      {system.databases.length > 0 && (
        <ul className="flex flex-col divide-y divide-line">
          {system.databases.map((d) => (
            <li key={d.name} className="flex items-center justify-between gap-2 py-1.5">
              <div>
                <span className="font-mono text-xs">{d.name}</span>
                {d.description && <span className="ml-2 text-xs text-zinc-500">{d.description}</span>}
                <p className="text-xs text-zinc-500">secret {d.secret}</p>
              </div>
              <Button variant="ghost" disabled={busy} onClick={() => void onSave(current.filter((c) => c.name !== d.name))}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form
        className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]"
        onSubmit={async (e) => {
          e.preventDefault();
          await onSave([...current, { name: clean, description: description.trim() || null }]);
          setName("");
          setDescription("");
        }}
      >
        <input className={inputClass} placeholder="name, e.g. risk" value={name} onChange={(e) => setName(e.target.value)} />
        <input className={inputClass} placeholder="What's in it (helps the investigation)" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} />
        <Button type="submit" variant="secondary" disabled={busy || !valid || system.databases.length >= 10}>
          Add
        </Button>
      </form>
      {name && !valid && <p className="text-xs text-red-700">Lowercase letters, numbers and _, starting with a letter.</p>}
    </section>
  );
}

type Edge = { from: string; to: string; via?: string | null };

function ServiceMap({ system, busy, onSave }: { system: System; busy: boolean; onSave: (edges: Edge[]) => Promise<void> }) {
  const [edges, setEdges] = useState<Edge[]>(system.serviceMap.edges);
  const [seen, setSeen] = useState(system.serviceMap.edges);
  // Take the saved map again when it changes on the server (e.g. from the CLI).
  if (seen !== system.serviceMap.edges) {
    setSeen(system.serviceMap.edges);
    setEdges(system.serviceMap.edges);
  }
  const names = system.repositories.map((r) => r.fullName.split("/")[1]!);
  const set = (i: number, patch: Partial<Edge>) => setEdges(edges.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const dirty = JSON.stringify(edges) !== JSON.stringify(system.serviceMap.edges);

  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-medium">Service map</h3>
      <p className="text-xs text-zinc-500">
        Which service calls which. It tells an investigation where to look next. Fill it in from your laptop with{" "}
        <code className="rounded bg-zinc-100 px-1">npx fixloop system-map --file x.code-workspace</code> (only names are sent).
      </p>
      <MapGraph edges={system.serviceMap.edges} />
      <datalist id={`svc-${system.id}`}>
        {names.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
      {edges.map((e, i) => (
        <div key={i} className="grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr_1fr_auto]">
          <input className={inputClass} list={`svc-${system.id}`} placeholder="from" value={e.from} onChange={(ev) => set(i, { from: ev.target.value })} />
          <span className="text-zinc-500">calls</span>
          <input className={inputClass} list={`svc-${system.id}`} placeholder="to" value={e.to} onChange={(ev) => set(i, { to: ev.target.value })} />
          <input className={inputClass} placeholder="via (optional)" value={e.via ?? ""} onChange={(ev) => set(i, { via: ev.target.value || null })} />
          <Button variant="ghost" onClick={() => setEdges(edges.filter((_, j) => j !== i))}>
            ✕
          </Button>
        </div>
      ))}
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setEdges([...edges, { from: "", to: "", via: null }])}>
          Add a call
        </Button>
        <Button disabled={busy || !dirty || edges.some((e) => !e.from.trim() || !e.to.trim())} onClick={() => void onSave(edges)}>
          Save map
        </Button>
      </div>
    </section>
  );
}

function WorkflowFile({ systemId, name, hubAccess }: { systemId: string; name: string; hubAccess: HubAccess }) {
  const [show, setShow] = useState(false);
  const [yaml, setYaml] = useState("");
  const [error, setError] = useState("");
  async function toggle() {
    setShow(!show);
    if (show) return;
    setError("");
    try {
      // Loaded fresh each time, so it reflects the latest databases and hub access.
      setYaml((await api<{ workflowTemplate: string }>(`/systems/${systemId}`)).workflowTemplate);
    } catch (err) {
      setError(errorMessage(err));
    }
  }
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <h3 className="font-medium">Workflow file for the hub repo</h3>
        <Badge value={hubAccess === "none" ? "unknown" : "present"} label={hubAccess === "none" ? "no hub access" : hubAccess === "github_app" ? "GitHub App" : "token"} />
      </div>
      <p className="text-xs text-zinc-500">
        Includes the hub access step and one line per extra database. Or let the CLI open a pull request with it:{" "}
        <code className="rounded bg-zinc-100 px-1">npx fixloop workflow --system &quot;{name}&quot;</code>
      </p>
      <div>
        <Button variant="secondary" onClick={() => void toggle()}>
          {show ? "Hide" : "Show the file"}
        </Button>
      </div>
      <ErrorText>{error}</ErrorText>
      {show &&
        (yaml ? (
          <div className="relative">
            <CopyButton text={yaml} className="absolute right-2 top-2" />
            <pre className="max-h-96 overflow-auto rounded bg-zinc-50 p-3 text-xs">{yaml}</pre>
          </div>
        ) : (
          <Spinner />
        ))}
    </section>
  );
}

/** The saved service map as a small drawing: services on a circle, an arrow per call. */
function MapGraph({ edges }: { edges: Edge[] }) {
  const nodes = [...new Set(edges.flatMap((e) => [e.from, e.to]))];
  if (nodes.length < 2) return null;
  const W = 520;
  const H = 260;
  const r = Math.min(W, H) / 2 - 36;
  const pos = new Map(nodes.map((n, i) => [n, { x: W / 2 + r * Math.cos((2 * Math.PI * i) / nodes.length - Math.PI / 2), y: H / 2 + r * Math.sin((2 * Math.PI * i) / nodes.length - Math.PI / 2) }]));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded border border-line bg-zinc-50" role="img" aria-label="Service map">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#71717a" />
        </marker>
      </defs>
      {edges.map((e, i) => {
        const a = pos.get(e.from)!;
        const b = pos.get(e.to)!;
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        // Stop short of the label so the arrow head stays visible.
        const k = 22 / len;
        return (
          <line key={i} x1={a.x + (b.x - a.x) * k} y1={a.y + (b.y - a.y) * k} x2={b.x - (b.x - a.x) * k} y2={b.y - (b.y - a.y) * k} stroke="#a1a1aa" strokeWidth={1.5} markerEnd="url(#arrow)">
            <title>{`${e.from} calls ${e.to}${e.via ? ` (${e.via})` : ""}`}</title>
          </line>
        );
      })}
      {nodes.map((n) => {
        const { x, y } = pos.get(n)!;
        return (
          <g key={n}>
            <rect x={x - 48} y={y - 11} width={96} height={22} rx={6} fill="white" stroke="#d4d4d8" />
            <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fill="#27272a">
              {n.length > 14 ? `${n.slice(0, 13)}…` : n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
