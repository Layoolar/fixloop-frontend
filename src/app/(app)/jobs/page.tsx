"use client";

import Link from "next/link";
import { useState } from "react";
import { api, errorMessage, type Task } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { FailureBox } from "@/components/integrations";
import { Badge, Button, Empty, ErrorText, Spinner, timeAgo } from "@/components/ui";

const ACTIVE = ["created", "dispatched", "running"];
const TYPES = [
  { value: "", label: "All" },
  { value: "investigate", label: "Investigations" },
  { value: "fix", label: "Fixes" },
  { value: "connection_test", label: "Connection tests" },
];
const STATES = ["", "running", "completed", "failed", "expired", "cancelled"];

interface JobEvent {
  type: string;
  message: string;
  createdAt: string;
}

export default function JobsPage() {
  const [type, setType] = useState("");
  const [state, setState] = useState("");
  const qs = new URLSearchParams({ ...(type ? { type } : {}), ...(state ? { state } : {}) }).toString();
  const { data, error: loadError, reload } = useApi<{ tasks: Task[] }>(`/tasks${qs ? `?${qs}` : ""}`, 8000);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const error = actionError || loadError;

  async function act(id: string, fn: () => Promise<unknown>) {
    setBusy(id);
    setActionError("");
    try {
      await fn();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusy("");
      reload();
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] leading-[1.15] font-semibold tracking-[-0.02em]">Jobs</h1>
        <div className="flex gap-2 text-sm">
          <select className="rounded-md border border-zinc-300 bg-white px-2 py-1" value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <select className="rounded-md border border-zinc-300 bg-white px-2 py-1" value={state} onChange={(e) => setState(e.target.value)}>
            {STATES.map((s) => (
              <option key={s} value={s}>
                {s ? s : "Any state"}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="text-sm text-zinc-500">Every job runs in your own GitHub Actions. This page refreshes by itself.</p>
      <ErrorText>{error}</ErrorText>
      {!data ? (
        !error && <Spinner />
      ) : data.tasks.length === 0 ? (
        <Empty title="No jobs yet">Investigations, fixes and connection tests show up here when they start.</Empty>
      ) : (
        <ul className="flex flex-col divide-y divide-line rounded-xl border border-line bg-white shadow-card">
          {data.tasks.map((t) => (
            <li key={t.id} className="flex flex-col gap-2 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                  <Badge value={t.state} />
                  <span className="font-medium">{t.type.replace(/_/g, " ")}</span>
                  <span className="text-zinc-500">{t.repository}</span>
                  {t.issueId && (
                    <Link href={`/issues/${t.issueId}`} className="truncate text-zinc-700 hover:underline">
                      {t.issueSummary ?? "Issue"}
                    </Link>
                  )}
                  {t.pr && (
                    <a href={t.pr.url} target="_blank" rel="noreferrer" className="text-brand hover:underline">
                      PR #{t.pr.number} ({t.pr.status}) ↗
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span>{timeAgo(t.createdAt)}</span>
                  {t.runUrl && (
                    <a href={t.runUrl} target="_blank" rel="noreferrer" className="text-brand hover:underline">
                      run ↗
                    </a>
                  )}
                  <Button variant="ghost" onClick={() => setOpen(open === t.id ? null : t.id)}>
                    {open === t.id ? "Hide" : "Details"}
                  </Button>
                  {ACTIVE.includes(t.state) && (
                    <Button variant="danger" disabled={busy === t.id} onClick={() => window.confirm("Cancel this job?") && act(t.id, () => api(`/tasks/${t.id}/cancel`, { method: "POST" }))}>
                      Cancel
                    </Button>
                  )}
                  {["failed", "expired", "cancelled"].includes(t.state) && (
                    <Button variant="secondary" disabled={busy === t.id} onClick={() => act(t.id, () => api(`/tasks/${t.id}/retry`, { method: "POST" }))}>
                      Retry
                    </Button>
                  )}
                </div>
              </div>
              {(t.state === "failed" || t.state === "expired") && <FailureBox task={t} />}
              {open === t.id && <JobEvents id={t.id} live={ACTIVE.includes(t.state)} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function JobEvents({ id, live }: { id: string; live: boolean }) {
  const { data, error } = useApi<{ events: JobEvent[] }>(`/tasks/${id}`, live ? 4000 : 0);
  if (error) return <ErrorText>{error}</ErrorText>;
  if (!data) return <Spinner />;
  if (data.events.length === 0) return <p className="text-xs text-zinc-500">No progress reported yet.</p>;
  return (
    <ol className="flex flex-col gap-1 rounded bg-zinc-50 p-2 font-mono text-xs text-zinc-700">
      {data.events.map((e, i) => (
        <li key={i} className="flex gap-2">
          <span className="shrink-0 text-zinc-500">{new Date(e.createdAt).toLocaleTimeString()}</span>
          <span className="shrink-0 text-zinc-500">{e.type}</span>
          <span className="whitespace-pre-wrap break-words">{e.message}</span>
        </li>
      ))}
    </ol>
  );
}
