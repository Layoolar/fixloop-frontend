"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { api, can, errorMessage, type Client, type Connections, type Draft, type FixResult, type Investigation, type IssueDetail, type Repo, type System, type Task } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { useMe } from "@/components/AppShell";
import { FailureBox } from "@/components/integrations";
import { ChatSettings, PersonEditor, TRUST_HELP, TRUST_LABEL } from "@/components/people";
import { Avatar, Badge, Button, Card, ErrorText, Spinner, inputClass, timeAgo } from "@/components/ui";

const ACTIVE = ["created", "dispatched", "running"];
const SOURCE_LABEL: Record<string, string> = { telegram: "Telegram", slack: "Slack", whatsapp: "WhatsApp", zendesk: "Zendesk", intercom: "Intercom", freshdesk: "Freshdesk", hubspot: "HubSpot" };

export default function IssuePage() {
  const { id } = useParams<{ id: string }>();
  const [working, setWorking] = useState(false);
  // Poll fast while a job runs in GitHub Actions, slowly otherwise.
  const { data, error: loadError, reload } = useApi<IssueDetail>(`/issues/${id}`, working ? 4000 : 20000);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const me = useMe();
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
  const isGroup = conversation.chatType === "group";
  const chatName = isGroup ? (conversation.title ?? "Group chat") : (conversation.endUserName ?? "Unknown user");
  const investigation = tasks.find((t) => t.type === "investigate");
  const pendingDraft = drafts.find((d) => d.status === "draft" || d.status === "send_failed" || d.status === "approved");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link href="/inbox" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-ink">
            <span aria-hidden="true">←</span> Inbox
          </Link>
          <div className="mt-2 flex items-center gap-3.5">
            <Avatar name={chatName} />
            <div className="min-w-0">
              <h1 className="truncate text-[26px] leading-[1.15] font-semibold tracking-[-0.02em]">{chatName}</h1>
              <p className="text-sm text-zinc-500">
                {SOURCE_LABEL[conversation.source] ?? conversation.source}
                {conversation.client ? ` · ${conversation.client.name}` : ""} · {isGroup ? "group chat" : "private chat"}
              </p>
            </div>
          </div>
          <p className="mt-3 max-w-[680px] text-[15px] text-zinc-800">{issue.summary ?? "Not sorted yet"}</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <Badge value={issue.status} />
            {issue.severity && <Badge value={issue.severity} label={`${issue.severity} priority`} dot={false} />}
            {issue.reporters > 1 && <Badge value="high" label={`${issue.reporters} people reported this`} />}
            {issue.fixedAt && <Badge value="completed" label="Fix is live" />}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            disabled={busy || !can(me, "investigate") || investigation?.state === "running" || investigation?.state === "dispatched"}
            onClick={() => act(() => api(`/issues/${issue.id}/investigate`, { method: "POST", body: { requestId: crypto.randomUUID() } }))}
          >
            {investigation && ACTIVE.includes(investigation.state) ? "Investigating…" : investigation ? "Investigate again" : "Investigate"}
          </Button>
          {issue.status !== "resolved" && (
            <Button variant="secondary" disabled={busy || !can(me, "triage")} onClick={() => act(() => api(`/issues/${issue.id}`, { method: "PATCH", body: { status: "resolved" } }))}>
              Resolve
            </Button>
          )}
          {(issue.status === "resolved" || issue.status === "closed") && (
            <Button variant="ghost" disabled={busy || !can(me, "triage")} onClick={() => act(() => api(`/issues/${issue.id}`, { method: "PATCH", body: { status: "open" } }))}>
              Reopen
            </Button>
          )}
        </div>
      </div>
      <ErrorText>{error}</ErrorText>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <Card title={`${isGroup ? "Group" : "Conversation"} · ${SOURCE_LABEL[conversation.source] ?? conversation.source}${conversation.bot ? ` ${conversation.source === "telegram" ? "@" : ""}${conversation.bot}` : ""}`}>
            <ol className="flex flex-col gap-3">
              {conversation.messages.map((m) => (
                <li key={m.id} className={`flex ${m.direction === "outbound" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-snug ${m.direction === "outbound" ? "rounded-br-md bg-brand text-white" : "rounded-bl-md bg-zinc-100 text-ink"}`}>
                    {isGroup && m.direction === "inbound" && m.senderName && <p className="mb-0.5 text-xs font-medium text-zinc-600">{m.senderName}</p>}
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    <p className={`mt-1 text-xs ${m.direction === "outbound" ? "text-white/70" : "text-zinc-500"}`}>{timeAgo(m.sentAt)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
          <ReplyEditor issueId={issue.id} draft={pendingDraft} botActive={conversation.botActive || conversation.source === "demo"} demo={conversation.source === "demo"} noteOnly={!!conversation.noteOnly} listenOnly={!!conversation.listenOnly} replyWindowEndsAt={conversation.replyWindowEndsAt ?? null} source={SOURCE_LABEL[conversation.source] ?? conversation.source} endUser={chatName} onChange={load} />
        </div>

        <div className="flex flex-col gap-5">
          <ReportersCard issue={issue} onChange={load} />
          <WhoCard data={data} draft={pendingDraft} onChange={load} />
          {investigation && <InvestigationCard task={investigation} onChange={load} />}
          <FixCard issue={issue} tasks={tasks.filter((t) => t.type === "fix")} onChange={load} />

          <TicketCard issue={issue} onChange={load} />
          <SystemPicker issueId={issue.id} systemId={issue.systemId ?? null} onChange={load} />
          <TriageCard triage={issue.triage} status={issue.triageStatus} />
          <Card title="Timeline">
            <ol className="flex flex-col gap-2 text-sm">
              {timeline.map((e, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span className="text-zinc-700 first-letter:uppercase">{e.action.replace(/\./g, " ").replace(/_/g, " ")}</span>
                  <span className="shrink-0 text-xs text-zinc-500">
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

function WhoCard({ data, draft, onChange }: { data: IssueDetail; draft?: Draft; onChange: () => Promise<void> }) {
  const { data: clientData } = useApi<{ clients: Client[] }>("/directory/clients");
  const [changed, setChanged] = useState(false);
  const clients = clientData?.clients ?? [];
  const { conversation, trust, people } = data;
  const saved = () => {
    setChanged(true);
    void onChange();
  };
  return (
    <Card title="Who is asking" actions={<Badge value={trust.level === "unverified" ? "failed" : "completed"} label={TRUST_LABEL[trust.level]} />}>
      <div className="flex flex-col gap-3 text-sm">
        <p className="text-zinc-600">
          {TRUST_HELP[trust.level]}
          {trust.client ? ` (${trust.client.name})` : ""}
        </p>
        {conversation.chatType === "group" && (
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-zinc-600">This group belongs to</span>
            <ChatSettings chat={conversation} clients={clients} onSaved={saved} />
            {clients.length === 0 && (
              <span className="text-xs text-zinc-500">
                Add the client on the <Link href="/clients" className="underline">Clients</Link> page first.
              </span>
            )}
          </label>
        )}
        {conversation.chatType === "private" && trust.level === "unverified" && (
          <WhoIsThis issueId={data.issue.id} draft={draft && draft.status !== "approved" ? draft : undefined} onChange={onChange} />
        )}
        {conversation.chatType === "private" &&
          people.map((p) => <PersonEditor key={`${p.id}-${p.role}-${p.client?.id}-${p.verified}`} person={p} clients={clients} onSaved={saved} />)}
        {conversation.chatType === "group" && people.length > 0 && (
          <p className="text-xs text-zinc-500">In this issue: {people.map((p) => p.name ?? "Unknown").join(", ")}</p>
        )}
        {changed && <p className="text-xs text-emerald-700">Saved. Click &quot;Investigate again&quot; to redo the draft with this.</p>}
      </div>
    </Card>
  );
}

/** "Who is this?": confirm which customer the reporter is. If the investigation already wrote the reply for them, it's swapped in. */
function WhoIsThis({ issueId, draft, onChange }: { issueId: string; draft?: Draft; onChange: () => Promise<void> }) {
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const candidates = draft?.identityCandidates ?? [];

  async function confirm(customerRef: string, label: string) {
    if (!window.confirm(`Confirm this person is ${label}? From now on they get answers about that customer's own records.`)) return;
    setBusy(true);
    setError("");
    try {
      const r = await api<{ redrafted: boolean }>(`/issues/${issueId}/vouch`, { method: "POST", body: { customerRef } });
      setDone(r.redrafted ? "Confirmed. The draft now has their details: check it, then send." : "Confirmed. Click \"Investigate again\" to answer with their details.");
      setRef("");
      await onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded border border-amber-200 bg-amber-50 p-3">
      <span className="font-medium">Who is this?</span>
      {candidates.length > 0 ? (
        <ul className="flex flex-col gap-1">
          {candidates.map((c, i) => (
            <li key={c.customer_ref} className="flex items-center justify-between gap-2">
              <span>
                <span className="font-medium">{c.name ?? c.customer_ref}</span> <span className="text-zinc-500">({c.customer_ref}): {c.reason}</span>
                {i === 0 && draft?.ifVerified && <span className="block text-xs text-emerald-700">A reply with their details is ready.</span>}
              </span>
              <Button variant="secondary" disabled={busy} onClick={() => confirm(c.customer_ref, `${c.name ?? c.customer_ref} (${c.customer_ref})`)}>
                That&apos;s them
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-zinc-600">Not linked to a customer, so the draft shares no account details.</p>
      )}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (ref.trim()) void confirm(ref.trim(), `customer ${ref.trim()}`);
        }}
      >
        <input value={ref} onChange={(e) => setRef(e.target.value)} maxLength={200} placeholder="Their customer ID in your database" className={inputClass} />
        <Button type="submit" variant="secondary" disabled={busy || !ref.trim()}>
          Confirm
        </Button>
      </form>
      {done && <p className="text-xs text-emerald-700">{done}</p>}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

function ReplyEditor({
  issueId,
  draft,
  botActive,
  demo = false,
  noteOnly,
  listenOnly,
  replyWindowEndsAt,
  source,
  endUser,
  onChange,
}: {
  issueId: string;
  draft?: Draft;
  botActive: boolean;
  demo?: boolean;
  noteOnly: boolean;
  listenOnly: boolean;
  replyWindowEndsAt: string | null;
  source: string;
  endUser: string | null;
  onChange: () => Promise<void>;
}) {
  const me = useMe();
  const mayReply = can(me, "reply");
  const [body, setBody] = useState(draft?.body ?? "");
  const [composing, setComposing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const draftKey = draft ? `${draft.id}:${draft.updatedAt}` : undefined;
  const [lastDraftKey, setLastDraftKey] = useState(draftKey);

  // A new or rewritten draft arrived (an investigation, or "who is this?" confirmed): show its text.
  if (draftKey !== lastDraftKey) {
    setLastDraftKey(draftKey);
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
    if (!window.confirm(noteOnly ? `Add this as a private note on the ${source} ticket?` : `Send this reply to ${endUser ?? "the user"} on ${source}?`)) return;
    await run(async () => {
      if (dirty) await api(`/drafts/${draft.id}`, { method: "PATCH", body: { body } });
      await api(`/drafts/${draft.id}/approve`, { method: "POST" });
    });
  }

  return (
    <Card
      title={draft?.kind === "fixed_notice" ? "\"It's fixed\" message" : draft ? "Suggested answer" : "Your reply"}
      description={draft?.status === "draft" ? "Check it, edit if you like, then send." : undefined}
      actions={draft && <Badge value={draft.status} label={draft.status === "draft" ? "Waiting for you" : undefined} />}
      className={draft?.status === "draft" ? "border-[#ffc9b5] ring-4 ring-accent/10" : ""}
    >
      <div className="flex flex-col gap-3">
        {draft?.status === "send_failed" && <ErrorText>Sending failed: {draft.sendError}. Fix the problem and try again.</ErrorText>}
        {demo && <p className="rounded-lg bg-brand-soft px-3.5 py-2.5 text-sm text-ink">Demo conversation: approving marks it as sent, nothing is actually sent.</p>}
        {!botActive && <ErrorText>The {source} connection for this conversation is disconnected. Reconnect it on the Integrations page to send.</ErrorText>}
        {listenOnly && <p className="text-xs text-zinc-500">This WhatsApp line only listens. Copy the reply and send it from your usual channel.</p>}
        {!listenOnly && replyWindowEndsAt && <WindowNote endsAt={replyWindowEndsAt} />}
        {draft?.teamNote && draft.status !== "sent" && (
          <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
            <span className="font-medium">Note for your team (not sent):</span> {draft.teamNote}
            {/account data|connect your app/i.test(draft.teamNote) && (
              <>
                {" "}
                <a href="/setup" className="underline">
                  Connect your app
                </a>
              </>
            )}
          </p>
        )}
        {noteOnly && <p className="text-xs text-zinc-500">This is a {source} ticket: approving adds the findings and this reply as a private note there. Your team sends the reply from {source}.</p>}
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={7} className={inputClass} disabled={busy || draft?.status === "approved"} />
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>
            {draft?.kind === "fixed_notice"
              ? "The fix is live. Sending this tells the reporter and resolves the issue."
              : draft?.taskId || draft?.origin === "investigation"
                ? "Written by the investigation. Check it before sending."
                : draft?.origin === "quick"
                  ? "Suggested from your Knowledge. Check it before sending."
                  : "Written by you."}
          </span>
          <span className={tooLong ? "text-red-600" : ""}>{body.length}/4000</span>
        </div>
        <ErrorText>{error}</ErrorText>
        <div className="flex flex-wrap gap-2">
          {draft ? (
            <>
              <Button onClick={approve} disabled={busy || !mayReply || !botActive || listenOnly || tooLong || !body.trim() || draft.status === "approved"}>
                {busy ? "Sending…" : draft.status === "send_failed" ? "Retry send" : noteOnly ? "Add as private note" : "Approve & send"}
              </Button>
              <Button variant="secondary" disabled={busy || !mayReply || !dirty || tooLong} onClick={() => run(() => api(`/drafts/${draft.id}`, { method: "PATCH", body: { body } }))}>
                Save
              </Button>
              <Button variant="danger" disabled={busy || !mayReply || draft.status === "approved"} onClick={() => run(() => api(`/drafts/${draft.id}/discard`, { method: "POST" }))}>
                Discard
              </Button>
            </>
          ) : (
            <>
              <Button disabled={busy || !mayReply || !body.trim() || tooLong} onClick={() => run(async () => { await api(`/issues/${issueId}/drafts`, { method: "POST", body: { body } }); setComposing(false); })}>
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
  const me = useMe();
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
          <FailureBox task={task} />
          <div>
            <Button variant="secondary" disabled={busy || !can(me, "investigate")} onClick={retry}>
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
          {(result.log_queries?.length ?? 0) > 0 && (
            <details>
              <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-zinc-500">Log searches ({result.log_queries!.length})</summary>
              <ul className="mt-2 flex flex-col gap-2">
                {result.log_queries!.map((q) => (
                  <li key={q.id}>
                    <code className="block whitespace-pre-wrap rounded bg-zinc-50 p-2 text-xs">
                      {q.id} · {q.source}: {q.query}
                    </code>
                    <span className="text-xs text-zinc-500">{q.error ? `error: ${q.error}` : `${q.count} results · ${q.duration_ms} ms`}</span>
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

function FixCard({ issue, tasks, onChange }: { issue: IssueDetail["issue"]; tasks: Task[]; onChange: () => Promise<void> }) {
  const me = useMe();
  const { data: repoData } = useApi<{ repositories: Repo[] }>("/github/repositories");
  const repos = (repoData?.repositories ?? []).filter((r) => r.enabled);
  const [picked, setPicked] = useState("");
  const [notes, setNotes] = useState("");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const latest = tasks[0];
  const running = latest && ACTIVE.includes(latest.state);
  const defaultRepo = [issue.targetRepoId, issue.suggestedRepoId].find((id) => id && repos.some((r) => r.id === id)) ?? repos[0]?.id ?? "";
  const repoId = picked || defaultRepo;

  async function create() {
    setBusy(true);
    setError("");
    try {
      await api(`/issues/${issue.id}/fix`, { method: "POST", body: { repositoryId: repoId, notes: notes.trim() || null, requestId: crypto.randomUUID() } });
      setOpen(false);
      setNotes("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
      await onChange();
    }
  }

  return (
    <Card title="Code fix" actions={latest && <Badge value={latest.state} />}>
      <div className="flex flex-col gap-3 text-sm">
        {latest && <FixResultView task={latest} />}
        {!open && !running && (
          <div className="flex items-center justify-between gap-3">
            <p className="text-zinc-500">{latest ? "Need another attempt?" : "Runs in your GitHub Actions and opens a pull request. Nothing is merged."}</p>
            <Button variant="secondary" disabled={repos.length === 0 || !can(me, "fix")} title={can(me, "fix") ? undefined : "Your role can't start fixes"} onClick={() => setOpen(true)}>
              {latest ? "New fix" : "Create fix"}
            </Button>
          </div>
        )}
        {repos.length === 0 && <p className="text-xs text-zinc-500">Enable a repository in Setup first.</p>}
        {open && (
          <div className="flex flex-col gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-600">Repository</span>
              <select className={inputClass} value={repoId} onChange={(e) => setPicked(e.target.value)}>
                {repos.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.fullName}
                    {r.id === issue.suggestedRepoId ? " (suggested)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-600">Notes for the agent (optional)</span>
              <textarea className={inputClass} rows={3} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. the bug is in the checkout total; keep the change small" />
            </label>
            <ErrorText>{error}</ErrorText>
            <div className="flex gap-2">
              <Button disabled={busy || !repoId} onClick={create}>
                {busy ? "Starting…" : "Start fix"}
              </Button>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

function FixResultView({ task }: { task: Task }) {
  const result = task.state === "completed" ? (task.result as FixResult | null) : null;
  if (ACTIVE.includes(task.state)) return <p className="text-zinc-500">Running in your GitHub Actions ({task.repository}). This page updates by itself.</p>;
  if (task.state === "failed" || task.state === "expired") return <FailureBox task={task} />;
  if (!result) return null;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge value={result.status} />
        <Badge value={result.tests.status} label={`tests ${result.tests.status.replace(/_/g, " ")}`} />
        {task.pr && !task.changeSet && <Badge value={task.pr.status} label={`PR ${task.pr.status}`} />}
        {task.changeSet && task.changeSet.total > 1 && <Badge value={task.changeSet.merged === task.changeSet.total ? "merged" : "open"} label={`${task.changeSet.merged} of ${task.changeSet.total} merged`} />}
        {task.changeSet && task.changeSet.pullRequests.every((p) => p.deployedAt) && <Badge value="completed" label="live" />}
      </div>
      {task.changeSet && task.changeSet.total > 1 ? (
        <ol className="flex flex-col gap-1">
          {[...task.changeSet.pullRequests].sort((a, b) => a.mergeOrder - b.mergeOrder).map((p) => (
            <li key={p.url} className="flex items-center gap-2">
              <span className="w-4 text-xs text-zinc-500">{p.mergeOrder}.</span>
              <a href={p.url} target="_blank" rel="noreferrer" className="font-medium text-brand hover:underline">
                {p.repository} #{p.number} ↗
              </a>
              <Badge value={p.status} />
            </li>
          ))}
          <li className="text-xs text-zinc-500">Merge them in this order.</li>
        </ol>
      ) : task.pr && (
        <a href={task.pr.url} target="_blank" rel="noreferrer" className="font-medium text-brand hover:underline">
          #{task.pr.number} · {task.pr.branch}
          {result.pr?.draft ? " (draft)" : ""} ↗
        </a>
      )}
      <p className="whitespace-pre-wrap text-zinc-800">{result.summary}</p>
      {result.contract_changes && result.contract_changes.length > 0 && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Shared contract change: review with the teams that call it before merging ({result.contract_changes.join(", ")}).
        </p>
      )}
      {result.violations && result.violations.length > 0 && (
        <p className="text-red-700">Touched protected paths: {result.violations.join(", ")}</p>
      )}
      {result.files_changed.length > 0 && (
        <details>
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-zinc-500">Files changed ({result.files_changed.length})</summary>
          <ul className="mt-2 font-mono text-xs text-zinc-600">
            {result.files_changed.map((f) => (
              <li key={f.path}>
                {f.path} <span className="text-emerald-700">+{f.additions}</span> <span className="text-red-700">-{f.deletions}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
      {result.tests.output_excerpt && (
        <details>
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-zinc-500">Test output{result.tests.command ? ` (${result.tests.command})` : ""}</summary>
          <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded bg-zinc-50 p-2 text-xs">{result.tests.output_excerpt}</pre>
        </details>
      )}
    </div>
  );
}

function TriageCard({ triage, status }: { triage: Record<string, unknown> | null; status: string }) {
  if (status === "pending") return <Card title="Triage">Triaging…</Card>;
  // Demo data and hand-made issues have no triage result: nothing to show.
  if (status === "ok" && !triage) return null;
  if (status !== "ok" || !triage) {
    return (
      <Card title="Triage" actions={<Badge value="failed" label="Not sorted" />}>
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

/** Which product (system) this issue is about. Only shown when the workspace has systems. */
function SystemPicker({ issueId, systemId, onChange }: { issueId: string; systemId: string | null; onChange: () => Promise<void> }) {
  const { data } = useApi<{ systems: System[] }>("/systems");
  const [error, setError] = useState("");
  if (!data || data.systems.length === 0) return null;
  return (
    <Card title="System">
      <select
        className={inputClass}
        value={systemId ?? ""}
        onChange={async (e) => {
          setError("");
          try {
            await api(`/issues/${issueId}`, { method: "PATCH", body: { systemId: e.target.value || null } });
            await onChange();
          } catch (err) {
            setError(errorMessage(err));
          }
        }}
      >
        <option value="">{data.systems.length === 1 ? `Automatic (${data.systems[0]!.name})` : "Not set"}</option>
        {data.systems.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
      <p className="mt-1 text-xs text-zinc-500">The next investigation looks across this system&apos;s repos and databases.</p>
      <ErrorText>{error}</ErrorText>
    </Card>
  );
}

/** Other reports of the same problem: who joined this issue, or which issue this one joined. */
function ReportersCard({ issue, onChange }: { issue: IssueDetail["issue"]; onChange: () => Promise<void> }) {
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const open = useApi<{ issues: Array<{ id: string; summary: string | null; clientName: string | null; chatTitle: string | null; duplicateOfId: string | null }> }>(
    joining ? "/issues?status=open,investigating,awaiting_approval,replied,fix_in_progress,pr_opened&limit=100" : "/issues?limit=1",
  );
  async function join(target: string | null) {
    setError("");
    try {
      await api(`/issues/${issue.id}/join`, { method: "POST", body: { issueId: target } });
      setJoining(false);
      await onChange();
    } catch (err) {
      setError(errorMessage(err));
    }
  }
  if (issue.duplicateOf) {
    return (
      <Card title="Same problem as">
        <div className="flex flex-col gap-2 text-sm">
          <Link href={`/issues/${issue.duplicateOf.id}`} className="font-medium text-brand hover:underline">
            {issue.duplicateOf.summary ?? "Open issue"}
          </Link>
          <p className="text-xs text-zinc-500">The investigation and fix happen there. This reporter is told when the fix is live.</p>
          <div>
            <Button variant="ghost" onClick={() => void join(null)}>
              Not the same problem: split it off
            </Button>
          </div>
          <ErrorText>{error}</ErrorText>
        </div>
      </Card>
    );
  }
  const choices = (open.data?.issues ?? []).filter((i) => i.id !== issue.id && !i.duplicateOfId);
  return (
    <Card title={issue.reporters > 1 ? `${issue.reporters} reporters` : "Reporters"}>
      <div className="flex flex-col gap-2 text-sm">
        {issue.duplicates.length > 0 ? (
          <ul className="flex flex-col gap-1">
            {issue.duplicates.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-2">
                <Link href={`/issues/${d.id}`} className="text-brand hover:underline">
                  {d.from ?? "Reporter"}: {d.summary ?? "report"}
                </Link>
                <span className="shrink-0 text-xs text-zinc-500">{timeAgo(d.createdAt)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-zinc-500">Only this report so far. Reports of the same problem from other chats join automatically.</p>
        )}
        {joining ? (
          <select className={inputClass} defaultValue="" onChange={(e) => e.target.value && void join(e.target.value)}>
            <option value="">Join which open issue?</option>
            {choices.map((c) => (
              <option key={c.id} value={c.id}>
                {(c.clientName ?? c.chatTitle ?? "Chat") + ": " + (c.summary ?? "issue").slice(0, 80)}
              </option>
            ))}
          </select>
        ) : (
          <div>
            <Button variant="ghost" onClick={() => setJoining(true)}>
              Same problem as another issue…
            </Button>
          </div>
        )}
        <ErrorText>{error}</ErrorText>
      </div>
    </Card>
  );
}

/** Send the issue to Linear, Jira or GitHub Issues, or show the ticket it already has. */
function TicketCard({ issue, onChange }: { issue: IssueDetail["issue"]; onChange: () => Promise<void> }) {
  const me = useMe();
  const conns = useApi<Connections>("/connections");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const trackers = (conns.data?.trackers ?? []).filter((t) => t.status === "active");
  if (!issue.ticket && !trackers.length) return null;
  async function create(kind: string) {
    setBusy(true);
    setError("");
    try {
      await api(`/issues/${issue.id}/ticket`, { method: "POST", body: { kind } });
      await onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card title="Ticket">
      {issue.ticket ? (
        <a className="text-sm text-brand underline" href={issue.ticket.url} target="_blank" rel="noreferrer">
          {issue.ticket.ref}
        </a>
      ) : (
        <div className="flex flex-wrap gap-2">
          {trackers.map((t) => (
            <Button key={t.id} variant="secondary" disabled={busy || !can(me, "triage")} onClick={() => create(t.kind)}>
              Create in {t.label}
            </Button>
          ))}
        </div>
      )}
      <ErrorText>{error}</ErrorText>
    </Card>
  );
}

/** WhatsApp only allows free-form replies within 24 hours of the customer's last message. */
function WindowNote({ endsAt }: { endsAt: string }) {
  const [now] = useState(() => Date.now());
  const left = new Date(endsAt).getTime() - now;
  if (left <= 0) {
    return <ErrorText>WhatsApp&apos;s 24-hour reply window has closed. Ask the customer to write again, or reply from another channel.</ErrorText>;
  }
  const hours = Math.floor(left / 3_600_000);
  return <p className="text-xs text-zinc-500">WhatsApp reply window: {hours >= 1 ? `${hours} h` : `${Math.max(1, Math.round(left / 60_000))} min`} left.</p>;
}
