"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, can, errorMessage, ROLE_HINT, ROLE_LABEL, type Integrations, type Role, type TelegramMeLink, type WorkspaceInfo } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { useMe } from "@/components/AppShell";
import { CopyButton } from "@/components/CopyButton";
import { Badge, Button, Card, ErrorText, Spinner, inputClass, timeAgo } from "@/components/ui";
import { RemoveDemo } from "@/components/polish";

interface Invite {
  id: string;
  role: Role;
  expiresAt: string;
  createdAt: string;
}

export default function SettingsPage() {
  const me = useMe();
  const isOwner = can(me, "settings");
  const manageMembers = can(me, "members");
  const realOwner = me?.role === "owner";
  const ws = useApi<WorkspaceInfo>("/workspace");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  async function save(body: Record<string, unknown>, label: string) {
    setError("");
    setSaved("");
    try {
      await api("/workspace", { method: "PATCH", body });
      setSaved(label);
      ws.reload();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (!ws.data) return ws.error ? <ErrorText>{ws.error}</ErrorText> : <Spinner />;
  const { workspace, members } = ws.data;

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <h1 className="text-[26px] leading-[1.15] font-semibold tracking-[-0.02em]">Settings</h1>
      <ErrorText>{error}</ErrorText>
      {saved && <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{saved}</p>}
      {!isOwner && <p className="text-sm text-zinc-500">Only owners and admins can change settings. Your role: {me ? ROLE_LABEL[me.role] : ""}.</p>}

      <Card title="Workspace">
        <form
          className="flex gap-2"
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const name = String(new FormData(e.currentTarget).get("name") ?? "").trim();
            if (name) void save({ name }, "Workspace name saved.");
          }}
        >
          <input name="name" defaultValue={workspace.name} maxLength={100} required disabled={!isOwner} className={inputClass} />
          <Button type="submit" variant="secondary" disabled={!isOwner}>
            Save
          </Button>
        </form>
      </Card>

      <Card title="Automation">
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={workspace.autoInvestigate} disabled={!isOwner} onChange={(e) => save({ autoInvestigate: e.target.checked }, e.target.checked ? "Automatic investigations on." : "Automatic investigations off.")} />
          <span>
            Start an investigation automatically when triage says one is needed.
            <span className="block text-zinc-500">Replies are never sent without a person approving them. Fixes always need a click.</span>
          </span>
        </label>
      </Card>

      <Card title="Instant acknowledgement">
        <div className="flex flex-col gap-3 text-sm">
          <label className="flex items-start gap-2">
            <input type="checkbox" className="mt-1" checked={workspace.ackEnabled} disabled={!isOwner} onChange={(e) => save({ ackEnabled: e.target.checked }, e.target.checked ? "Acknowledgement on." : "Acknowledgement off.")} />
            <span>
              Reply right away when a new issue comes in from a customer chat, so they know it was seen.
              <span className="block text-zinc-500">You can turn it off for one client on the Clients page. Your team group never gets it.</span>
            </span>
          </label>
          <form
            className="flex flex-col gap-2"
            onSubmit={(e: FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              const ackText = String(new FormData(e.currentTarget).get("ackText") ?? "").trim();
              void save({ ackText: ackText || null }, "Acknowledgement text saved.");
            }}
          >
            <textarea name="ackText" rows={2} maxLength={500} defaultValue={workspace.ackText ?? ""} placeholder={workspace.defaultAckText} disabled={!isOwner || !workspace.ackEnabled} className={inputClass} />
            <div>
              <Button type="submit" variant="secondary" disabled={!isOwner || !workspace.ackEnabled}>
                Save text
              </Button>
            </div>
          </form>
        </div>
      </Card>

      <Card title="Close the loop">
        <div className="flex flex-col gap-3 text-sm">
          <p className="text-zinc-600">When a fix is live, every reporter gets an &quot;it&apos;s fixed&quot; message. A person approves each one.</p>
          <label className="flex flex-col gap-1">
            <span className="font-medium">A fix is live when</span>
            <select className={inputClass} value={workspace.deploySignal} disabled={!isOwner} onChange={(e) => save({ deploySignal: e.target.value }, "Saved.")}>
              <option value="merge">its pull request is merged</option>
              <option value="deployment">GitHub reports a successful deployment that includes it</option>
              <option value="release">a GitHub release that includes it is published</option>
            </select>
          </label>
          {workspace.deploySignal === "deployment" && (
            <form
              className="flex gap-2"
              onSubmit={(e: FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                const env = String(new FormData(e.currentTarget).get("env") ?? "").trim();
                if (env) void save({ deployEnvironment: env }, "Environment saved.");
              }}
            >
              <input name="env" defaultValue={workspace.deployEnvironment} placeholder="production" maxLength={100} disabled={!isOwner} className={inputClass} />
              <Button type="submit" variant="secondary" disabled={!isOwner}>
                Save environment
              </Button>
            </form>
          )}
          <form
            className="flex flex-col gap-2"
            onSubmit={(e: FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              const text = String(new FormData(e.currentTarget).get("fixed") ?? "").trim();
              void save({ fixedNoticeText: text || null }, "Message saved.");
            }}
          >
            <textarea name="fixed" rows={2} maxLength={1000} defaultValue={workspace.fixedNoticeText ?? ""} placeholder={workspace.defaultFixedNoticeText} disabled={!isOwner} className={inputClass} />
            <div>
              <Button type="submit" variant="secondary" disabled={!isOwner}>
                Save message
              </Button>
            </div>
          </form>
        </div>
      </Card>

      <Card title="Team group alerts">
        <div className="flex flex-col gap-3 text-sm">
          <label className="flex items-start gap-2">
            <input type="checkbox" className="mt-1" checked={workspace.weeklySummary} disabled={!isOwner} onChange={(e) => save({ weeklySummary: e.target.checked }, e.target.checked ? "Weekly summary on." : "Weekly summary off.")} />
            <span>
              Weekly summary: issues, reply and resolution times, drafts sent, fixes and time saved.
            </span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={workspace.slaMinutes !== null}
              disabled={!isOwner}
              onChange={(e) => save({ slaMinutes: e.target.checked ? 30 : null }, e.target.checked ? "Late-reply alerts on." : "Late-reply alerts off.")}
            />
            <span>Alert when a client issue has no reply after</span>
            <select
              className="rounded border border-zinc-300 bg-white px-1 py-0.5"
              value={workspace.slaMinutes ?? 30}
              disabled={!isOwner || workspace.slaMinutes === null}
              onChange={(e) => save({ slaMinutes: Number(e.target.value) }, "Saved.")}
            >
              {[15, 30, 60, 120, 240, 480, 1440].map((m) => (
                <option key={m} value={m}>
                  {m < 60 ? `${m} min` : m < 1440 ? `${m / 60} h` : "1 day"}
                </option>
              ))}
            </select>
          </label>
          <p className="text-xs text-zinc-500">Alerts go to your team group in Telegram. The instant acknowledgement doesn&apos;t count as a reply.</p>
        </div>
      </Card>

      <Card title="Draft style">
        <form
          className="flex flex-col gap-2 text-sm"
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const notes = String(new FormData(e.currentTarget).get("notes") ?? "").trim();
            void save({ styleNotes: notes || null }, "Style notes saved.");
          }}
        >
          <p className="text-zinc-600">How your team writes. Drafts also learn from the edits you make before sending (see Knowledge).</p>
          <textarea name="notes" rows={3} maxLength={1500} defaultValue={workspace.styleNotes ?? ""} placeholder="e.g. Friendly and short. Use the customer's first name. Sign off as The Acme team." disabled={!isOwner} className={inputClass} />
          <div>
            <Button type="submit" variant="secondary" disabled={!isOwner}>
              Save notes
            </Button>
          </div>
        </form>
      </Card>

      <TelegramAccount onError={setError} onChange={ws.reload} />

      <Card title={`Members (${members.length})`} className="scroll-mt-4" id="members">
        <ul className="flex flex-col divide-y divide-line text-sm">
          {members.map((m) => (
            <li key={m.id} className="flex items-center justify-between py-2">
              <span>
                {m.name ?? m.email} {m.name && <span className="text-zinc-500">{m.email}</span>}{" "}
                {!manageMembers && <Badge value={m.role === "owner" ? "present" : "unknown"} label={ROLE_LABEL[m.role]} />}{" "}
                {m.telegramLinked && <Badge value="present" label="Telegram linked" />}
              </span>
              <span className="flex items-center gap-2">
              {manageMembers && (
                <RoleSelect
                  value={m.role}
                  allowOwner={realOwner}
                  disabled={m.role === "owner" && !realOwner}
                  onChange={(role) => api(`/workspace/members/${m.id}`, { method: "PATCH", body: { role } }).then(ws.reload, (err) => setError(errorMessage(err)))}
                />
              )}
              {manageMembers && m.role !== "owner" && m.id !== me?.user.id && (
                <Button
                  variant="danger"
                  onClick={async () => {
                    if (!window.confirm(`Remove ${m.email}? They are signed out right away.`)) return;
                    await api(`/workspace/members/${m.id}`, { method: "DELETE" }).then(ws.reload, (err) => setError(errorMessage(err)));
                  }}
                >
                  Remove
                </Button>
              )}
              </span>
            </li>
          ))}
        </ul>
        {manageMembers && <Invites onError={setError} allowOwner={realOwner} />}
      </Card>

      <DataPrivacy workspace={workspace} editable={isOwner} canExport={can(me, "audit")} save={save} />

      {realOwner && <DeleteWorkspace name={workspace.name} />}
    </div>
  );
}

/** Links your own Telegram account so you can press Approve / Edit / Discard in the team group. */
function TelegramAccount({ onError, onChange }: { onError: (msg: string) => void; onChange: () => void }) {
  const integrations = useApi<Integrations>("/integrations");
  const [code, setCode] = useState<TelegramMeLink | null>(null);
  const linked = integrations.data?.me.linked;
  const hasBot = integrations.data?.telegram.some((t) => t.status === "active");

  async function make() {
    try {
      setCode(await api<TelegramMeLink>("/integrations/telegram/me-link", { method: "POST" }));
    } catch (err) {
      onError(errorMessage(err));
    }
  }
  async function unlink() {
    if (!window.confirm("Unlink your Telegram? You won't be able to approve from the team group until you link it again.")) return;
    await api("/integrations/telegram/me-link", { method: "DELETE" }).then(
      () => {
        setCode(null);
        integrations.reload();
        onChange();
      },
      (err) => onError(errorMessage(err)),
    );
  }

  return (
    <Card title="Your Telegram">
      <div className="flex flex-col gap-2 text-sm">
        <p className="text-zinc-600">Link your own Telegram account to approve, edit or discard draft replies from your team group. Only linked teammates can press those buttons.</p>
        {!integrations.data ? (
          <Spinner />
        ) : linked ? (
          <div className="flex items-center justify-between gap-2">
            <span>
              <Badge value="present" label="Linked" /> {integrations.data.me.displayName ?? ""}
              {integrations.data.me.username ? <span className="text-zinc-500"> @{integrations.data.me.username}</span> : null}
            </span>
            <Button variant="ghost" onClick={unlink}>
              Unlink
            </Button>
          </div>
        ) : !hasBot ? (
          <p className="text-zinc-500">Connect a Telegram bot on the Integrations page first.</p>
        ) : code ? (
          <div className="flex flex-col gap-2 rounded-md bg-zinc-50 p-3">
            <p>
              Open this link in Telegram and press <b>Start</b>:
            </p>
            <div className="flex items-center gap-2">
              <a href={code.link} target="_blank" rel="noreferrer" className="truncate text-brand underline">
                {code.link}
              </a>
              <CopyButton text={code.link} />
            </div>
            <p className="text-zinc-500">
              Or send <code className="rounded bg-white px-1">{code.command}</code> to @{code.botUsername}. The code works once, for 15 minutes.
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => integrations.reload()}>
                I&apos;ve done it
              </Button>
              <Button variant="ghost" onClick={make}>
                New code
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <Button onClick={make}>Link Telegram</Button>
          </div>
        )}
      </div>
    </Card>
  );
}

function DeleteWorkspace({ name }: { name: string }) {
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    if (!window.confirm(`Delete ${name} and all its data? This can't be undone.`)) return;
    setBusy(true);
    setError("");
    try {
      await api("/workspace", { method: "DELETE", body: { confirmName: typed } });
      router.push("/signup");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Card title="Delete workspace">
      <div className="flex flex-col gap-2 text-sm">
        <p className="text-zinc-600">
          Deletes every conversation, issue, job, draft and log entry, removes the Telegram webhook, uninstalls the GitHub App, and deletes the accounts of members who aren&apos;t in another workspace. Pull requests already opened stay in your repositories.
        </p>
        <label className="flex flex-col gap-1">
          <span className="text-xs text-zinc-500">
            Type <b>{name}</b> to confirm
          </span>
          <input className={inputClass} value={typed} onChange={(e) => setTyped(e.target.value)} />
        </label>
        <ErrorText>{error}</ErrorText>
        <div>
          <Button variant="danger" disabled={busy || typed.trim() !== name} onClick={remove}>
            {busy ? "Deleting…" : "Delete workspace"}
          </Button>
        </div>
      </div>
    </Card>
  );
}

function Invites({ onError, allowOwner }: { onError: (msg: string) => void; allowOwner: boolean }) {
  const list = useApi<{ invites: Invite[] }>("/workspace/invites");
  const [link, setLink] = useState("");
  const [role, setRole] = useState<Role>("agent");

  async function create() {
    try {
      const res = await api<{ url: string }>("/workspace/invites", { method: "POST", body: { role } });
      setLink(res.url);
      list.reload();
    } catch (err) {
      onError(errorMessage(err));
    }
  }

  return (
    <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3 text-sm">
      <div className="flex items-center justify-between">
        <p className="text-zinc-600">Invite a teammate with a one-time link (valid 7 days). They join with the role you pick.</p>
        <span className="flex items-center gap-2">
          <RoleSelect value={role} allowOwner={allowOwner} onChange={setRole} />
          <Button variant="secondary" onClick={create}>
            Create invite link
          </Button>
        </span>
      </div>
      {link && (
        <div className="flex items-center gap-2 rounded-md bg-zinc-50 p-2">
          <code className="min-w-0 flex-1 truncate text-xs">{link}</code>
          <CopyButton text={link} />
        </div>
      )}
      {link && <p className="text-xs text-zinc-500">Shown once. Send it privately; anyone with the link can join.</p>}
      {(list.data?.invites ?? []).map((i) => (
        <div key={i.id} className="flex items-center justify-between text-xs text-zinc-500">
          <span>
            Unused invite ({ROLE_LABEL[i.role]}) · created {timeAgo(i.createdAt)} · expires {new Date(i.expiresAt).toLocaleDateString()}
          </span>
          <Button variant="ghost" onClick={() => api(`/workspace/invites/${i.id}`, { method: "DELETE" }).then(list.reload, (err) => onError(errorMessage(err)))}>
            Revoke
          </Button>
        </div>
      ))}
    </div>
  );
}

const ROLE_ORDER: Role[] = ["owner", "admin", "agent", "developer", "viewer"];

function RoleSelect({ value, allowOwner, disabled, onChange }: { value: Role; allowOwner: boolean; disabled?: boolean; onChange: (role: Role) => void }) {
  return (
    <select
      className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs"
      value={value}
      disabled={disabled}
      title={ROLE_HINT[value]}
      onChange={(e) => onChange(e.target.value as Role)}
    >
      {ROLE_ORDER.filter((r) => allowOwner || r !== "owner" || value === "owner").map((r) => (
        <option key={r} value={r} title={ROLE_HINT[r]}>
          {ROLE_LABEL[r]}
        </option>
      ))}
    </select>
  );
}

/** Retention, PII masking and the audit log export (Brainstorm §7). */
function DataPrivacy({
  workspace,
  editable,
  canExport,
  save,
}: {
  workspace: WorkspaceInfo["workspace"];
  editable: boolean;
  canExport: boolean;
  save: (body: Record<string, unknown>, label: string) => Promise<void>;
}) {
  const [days, setDays] = useState(workspace.retentionDays ? String(workspace.retentionDays) : "");
  return (
    <Card title="Data and privacy">
      <div className="flex flex-col gap-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-zinc-600">Sample conversations from “See it with demo data”:</span>
          <RemoveDemo onDone={() => undefined} />
        </div>
        <form
          className="flex flex-col gap-2"
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const n = days.trim() ? Number(days) : null;
            void save({ retentionDays: n }, n ? `Conversations older than ${n} days will be deleted.` : "Conversations are kept until you delete them.");
          }}
        >
          <p className="font-medium">Keep conversations for</p>
          <p className="text-zinc-600">
            Older chat messages, sent or discarded drafts, team group cards and job logs are deleted every hour. Issues, their timings and pull request links, knowledge and the audit log stay. Empty means keep everything.
          </p>
          <div className="flex items-center gap-2">
            <input type="number" min={7} max={3650} value={days} onChange={(e) => setDays(e.target.value)} placeholder="forever" disabled={!editable} className={`${inputClass} w-32`} />
            <span className="text-zinc-500">days</span>
            <Button type="submit" variant="secondary" disabled={!editable}>
              Save
            </Button>
          </div>
        </form>

        <div className="flex flex-col gap-2">
          <p className="font-medium">Mask personal data when messages arrive</p>
          <p className="text-zinc-600">Masked text is what gets stored and what the AI sees. The original is never saved.</p>
          <label className="flex items-start gap-2">
            <input type="checkbox" className="mt-1" checked={workspace.piiRedactCards} disabled={!editable} onChange={(e) => save({ piiRedactCards: e.target.checked }, e.target.checked ? "Card numbers will be masked." : "Card numbers won't be masked.")} />
            <span>
              Card numbers <span className="text-zinc-500">(kept as &quot;card ending 4242&quot;)</span>
            </span>
          </label>
          <label className="flex items-start gap-2">
            <input type="checkbox" className="mt-1" checked={workspace.piiRedactContacts} disabled={!editable} onChange={(e) => save({ piiRedactContacts: e.target.checked }, e.target.checked ? "Emails and phone numbers will be masked." : "Emails and phone numbers won't be masked.")} />
            <span>
              Emails and phone numbers <span className="text-zinc-500">(turn off if investigations look customers up by email)</span>
            </span>
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <p className="font-medium">Audit log</p>
          <p className="text-zinc-600">Every change in this workspace: who did it, what and when.</p>
          {canExport ? (
            <div className="flex gap-2">
              <a className="rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50" href="/api/workspace/audit?format=csv">
                Download CSV
              </a>
              <a className="rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50" href="/api/workspace/audit?format=json">
                Download JSON
              </a>
            </div>
          ) : (
            <p className="text-zinc-500">Only owners and admins can export it.</p>
          )}
        </div>
      </div>
    </Card>
  );
}
