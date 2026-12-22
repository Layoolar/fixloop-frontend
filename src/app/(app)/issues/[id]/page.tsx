"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { api, errorMessage, type Draft, type Investigation, type IssueDetail, type Task } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { Badge, Button, Card, ErrorText, Spinner, inputClass, timeAgo } from "@/components/ui";

const ACTIVE = ["created", "dispatched", "running"];

export default function IssuePage() {
  const { id } = useParams<{ id: string }>();
  const [working, setWorking] = useState(false);
  // Poll fast while a job runs in GitHub Actions, slowly otherwise.
  const { data, error: loadError, reload } = useApi<IssueDetail>(`/issues/${id}`, working ? 4000 : 20000);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const error = actionError || loadError;

  const nowWorking = data?.tasks.some((t) => ACTIVE.includes(t.state)) ?? false;
  if (nowWorking !== working) setWorking(nowWorking);

  const load = async () => reload();

  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    setActionError("");
    try {
      await fn();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusy(false);
      reload();
    }
  }

  if (!data) return error ? <ErrorText>{error}</ErrorText> : <Spinner />;
  const { issue, conversation, tasks, drafts, timeline } = data;
  const investigation = tasks.find((t) => t.type === "investigate");
  const pendingDraft = drafts.find((d) => d.status === "draft" || d.status === "send_failed" || d.status === "approved");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/inbox" className="text-sm text-zinc-500 hover:text-zinc-900">
            ← Inbox
          </Link>
          <h1 className="mt-1 flex items-center gap-2 text-xl font-semibold">
            {conversation.endUserName ?? "Unknown user"} <Badge value={issue.status} />
            {issue.severity && <Badge value={issue.severity} />}
          </h1>
          <p className="mt-1 text-sm text-zinc-600">{issue.summary ?? "Not triaged yet"}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            disabled={busy || investigation?.state === "running" || investigation?.state === "dispatched"}
            onClick={() => act(() => api(`/issues/${issue.id}/investigate`, { method: "POST", body: { requestId: crypto.randomUUID() } }))}
          >
            {investigation && ACTIVE.includes(investigation.state) ? "Investigating…" : investigation ? "Investigate again" : "Investigate"}
          </Button>
          {issue.status !== "resolved" && (
            <Button variant="secondary" disabled={busy} onClick={() => act(() => api(`/issues/${issue.id}`, { method: "PATCH", body: { status: "resolved" } }))}>
              Resolve
            </Button>
          )}
          {(issue.status === "resolved" || issue.status === "closed") && (
            <Button variant="ghost" disabled={busy} onClick={() => act(() => api(`/issues/${issue.id}`, { method: "PATCH", body: { status: "open" } }))}>
              Reopen
            </Button>
          )}
        </div>
      </div>
      <ErrorText>{error}</ErrorText>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="flex flex-col gap-4 lg:col-span-3">
          <Card title={`Conversation · Telegram @${conversation.bot}`}>
            <ol className="flex flex-col gap-2">
              {conversation.messages.map((m) => (
                <li key={m.id} className={`flex ${m.direction === "outbound" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${m.direction === "outbound" ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-900"}`}>
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    <p className={`mt-1 text-[11px] ${m.direction === "outbound" ? "text-zinc-400" : "text-zinc-500"}`}>{timeAgo(m.sentAt)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
          <ReplyEditor issueId={issue.id} draft={pendingDraft} botActive={conversation.botActive} endUser={conversation.endUserName} onChange={load} />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-2">
          {investigation && <InvestigationCard task={investigation} onChange={load} />}
          <TriageCard triage={issue.triage} status={issue.triageStatus} />
          <Card title="Timeline">
            <ol className="flex flex-col gap-1.5 text-sm">
              {timeline.map((e, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span className="text-zinc-700">{e.action.replace(/\./g, " ").replace(/_/g, " ")}</span>
                  <span className="shrink-0 text-xs text-zinc-400">
                    {e.actorType} · {timeAgo(e.createdAt)}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ReplyEditor({ issueId, draft, botActive, endUser, onChange }: { issueId: string; draft?: Draft; botActive: boolean; endUser: string | null; onChange: () => Promise<void> }) {
  const [body, setBody] = useState(draft?.body ?? "");
  const [composing, setComposing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [lastDraftId, setLastDraftId] = useState(draft?.id);

  // A new draft arrived (e.g. from an investigation): show its text.
  if (draft?.id !== lastDraftId) {
    setLastDraftId(draft?.id);
    setBody(draft?.body ?? "");
  }

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
      await onChange();
    }
  }

  if (!draft && !composing) {
    return (
      <Card title="Reply">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-zinc-500">No draft yet. Run an investigation, or write the reply yourself.</p>
          <Button variant="secondary" onClick={() => setComposing(true)}>
            Write a reply
          </Button>
        </div>
      </Card>
    );
  }

  const dirty = draft ? body.trim() !== draft.body : body.trim().length > 0;
  const tooLong = body.length > 4000;

  async function approve() {
    if (!draft) return;
    if (!window.confirm(`Send this reply to ${endUser ?? "the user"} on Telegram?`)) return;
    await run(async () => {
      if (dirty) await api(`/drafts/${draft.id}`, { method: "PATCH", body: { body } });
      await api(`/drafts/${draft.id}/approve`, { method: "POST" });
    });
  }

  return (
    <Card title="Draft reply" actions={draft && <Badge value={draft.status} />}>
      <div className="flex flex-col gap-3">
        {draft?.status === "send_failed" && <ErrorText>Sending failed: {draft.sendError}. Fix the problem and try again.</ErrorText>}
        {!botActive && <ErrorText>The Telegram bot for this conversation is disconnected. Reconnect it in Setup to send.</ErrorText>}
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={7} className={inputClass} disabled={busy || draft?.status === "approved"} />
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>{draft?.taskId ? "Written by the investigation. Check it before sending." : "Written by you."}</span>
          <span className={tooLong ? "text-red-600" : ""}>{body.length}/4000</span>
        </div>
        <ErrorText>{error}</ErrorText>
        <div className="flex flex-wrap gap-2">
          {draft ? (
            <>
              <Button onClick={approve} disabled={busy || !botActive || tooLong || !body.trim() || draft.status === "approved"}>
                {busy ? "Sending…" : draft.status === "send_failed" ? "Retry send" : "Approve & send"}
              </Button>
              <Button variant="secondary" disabled={busy || !dirty || tooLong} onClick={() => run(() => api(`/drafts/${draft.id}`, { method: "PATCH", body: { body } }))}>
                Save
              </Button>
              <Button variant="danger" disabled={busy || draft.status === "approved"} onClick={() => run(() => api(`/drafts/${draft.id}/discard`, { method: "POST" }))}>
                Discard
              </Button>
            </>
          ) : (
            <>
              <Button disabled={busy || !body.trim() || tooLong} onClick={() => run(async () => { await api(`/issues/${issueId}/drafts`, { method: "POST", body: { body } }); setComposing(false); })}>
                Save draft
              </Button>
              <Button variant="ghost" onClick={() => setComposing(false)}>
                Cancel
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

function InvestigationCard({ task, onChange }: { task: Task; onChange: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const result = task.state === "completed" ? (task.result as Investigation | null) : null;

  async function retry() {
    setBusy(true);
    await api(`/tasks/${task.id}/retry`, { method: "POST" }).catch(() => undefined);
    setBusy(false);
    await onChange();
  }

  return (
    <Card title="Investigation" actions={<Badge value={task.state} />}>
      {ACTIVE.includes(task.state) && <p className="text-sm text-zinc-500">Running in your GitHub Actions ({task.repository}). This page updates by itself.</p>}
      {(task.state === "failed" || task.state === "expired") && (
        <div className="flex flex-col gap-2">
          <ErrorText>
            {task.failureCategory?.replace(/_/g, " ")}: {task.failureSummary ?? "No details"}
          </ErrorText>
          <div>
            <Button variant="secondary" disabled={busy} onClick={retry}>
              Retry
            </Button>
          </div>
        </div>
      )}
      {result && (
        <div className="flex flex-col gap-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Badge value={result.status} />
            <span className="text-zinc-500">confidence {Math.round(result.confidence * 100)}%</span>
            {!result.identity_verified && <Badge value="failed" label="identity not verified" />}
          </div>
          <p className="whitespace-pre-wrap text-zinc-800">{result.diagnosis}</p>
          {result.facts.length > 0 && (
            <div>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">Facts (with evidence)</h3>
              <ul className="flex flex-col gap-1.5">
                {result.facts.map((f, i) => (
                  <li key={i}>
                    {f.statement}{" "}
                    {f.evidence.map((e, j) => (
                      <code key={j} className="ml-1 rounded bg-zinc-100 px-1 py-0.5 text-xs text-zinc-600">
                        {e.ref}
                      </code>
                    ))}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {result.hypotheses.length > 0 && (
            <div>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">Hypotheses (not verified)</h3>
              <ul className="list-disc pl-5 text-zinc-600">
                {result.hypotheses.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-zinc-600">
            <span className="font-medium text-zinc-800">Next step:</span> {result.suggested_next_step}
          </p>
          {result.queries.length > 0 && (
            <details>
              <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-zinc-500">Queries run ({result.queries.length})</summary>
              <ul className="mt-2 flex flex-col gap-2">
                {result.queries.map((q) => (
                  <li key={q.id}>
                    <code className="block whitespace-pre-wrap rounded bg-zinc-50 p-2 text-xs">
                      {q.id}: {q.sql}
                    </code>
                    <span className="text-xs text-zinc-500">{q.error ? `error: ${q.error}` : `${q.row_count} rows · ${q.duration_ms} ms`}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
          {result.files_examined.length > 0 && (
            <details>
              <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-zinc-500">Files read ({result.files_examined.length})</summary>
              <ul className="mt-2 font-mono text-xs text-zinc-600">
                {result.files_examined.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
      {task.state === "completed" && !result && <p className="text-sm text-zinc-500">Finished without a result.</p>}
    </Card>
  );
}

function TriageCard({ triage, status }: { triage: Record<string, unknown> | null; status: string }) {
  if (status === "pending") return <Card title="Triage">Triaging…</Card>;
  if (status !== "ok" || !triage) {
    return (
      <Card title="Triage" actions={<Badge value="failed" label={status.replace(/_/g, " ")} />}>
        <p className="text-sm text-zinc-500">Triage couldn&apos;t classify this issue automatically. Review it yourself.</p>
      </Card>
    );
  }
  const t = triage as { category?: string; reasoning_summary?: string; suggested_next_step?: string; needs_investigation?: boolean; needs_code_change?: boolean; confidence?: number };
  return (
    <Card title="Triage">
      <div className="flex flex-col gap-2 text-sm">
        <div className="flex flex-wrap gap-2">
          {t.category && <Badge value="unknown" label={t.category} />}
          {t.needs_investigation && <Badge value="investigating" label="needs investigation" />}
          {t.needs_code_change && <Badge value="fix_in_progress" label="needs code change" />}
        </div>
        {t.reasoning_summary && <p className="text-zinc-700">{t.reasoning_summary}</p>}
        {t.suggested_next_step && <p className="text-zinc-500">Suggested: {t.suggested_next_step}</p>}
      </div>
    </Card>
  );
}
