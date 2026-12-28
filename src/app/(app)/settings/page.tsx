"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, errorMessage, type Integrations, type TelegramMeLink, type WorkspaceInfo } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { useMe } from "@/components/AppShell";
import { CopyButton } from "@/components/CopyButton";
import { Badge, Button, Card, ErrorText, Spinner, inputClass, timeAgo } from "@/components/ui";

interface Invite {
  id: string;
  expiresAt: string;
  createdAt: string;
}

export default function SettingsPage() {
  const me = useMe();
  const isOwner = me?.role === "owner";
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
      <h1 className="text-xl font-semibold">Settings</h1>
      <ErrorText>{error}</ErrorText>
      {saved && <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{saved}</p>}
      {!isOwner && <p className="text-sm text-zinc-500">Only workspace owners can change settings.</p>}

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

      <TelegramAccount onError={setError} onChange={ws.reload} />

      <Card title={`Members (${members.length})`}>
        <ul className="flex flex-col divide-y divide-zinc-100 text-sm">
          {members.map((m) => (
            <li key={m.id} className="flex items-center justify-between py-2">
              <span>
                {m.name ?? m.email} {m.name && <span className="text-zinc-500">{m.email}</span>} <Badge value={m.role === "owner" ? "present" : "unknown"} label={m.role} />{" "}
                {m.telegramLinked && <Badge value="present" label="Telegram linked" />}
              </span>
              {isOwner && m.role !== "owner" && (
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
            </li>
          ))}
        </ul>
        {isOwner && <Invites onError={setError} />}
      </Card>

      {isOwner && <DeleteWorkspace name={workspace.name} />}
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
              <a href={code.link} target="_blank" rel="noreferrer" className="truncate text-blue-700 underline">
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

function Invites({ onError }: { onError: (msg: string) => void }) {
  const list = useApi<{ invites: Invite[] }>("/workspace/invites");
  const [link, setLink] = useState("");

  async function create() {
    try {
      const res = await api<{ url: string }>("/workspace/invites", { method: "POST" });
      setLink(res.url);
      list.reload();
    } catch (err) {
      onError(errorMessage(err));
    }
  }

  return (
    <div className="mt-3 flex flex-col gap-2 border-t border-zinc-100 pt-3 text-sm">
      <div className="flex items-center justify-between">
        <p className="text-zinc-600">Invite a teammate with a one-time link (valid 7 days). They join as a member.</p>
        <Button variant="secondary" onClick={create}>
          Create invite link
        </Button>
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
            Unused invite · created {timeAgo(i.createdAt)} · expires {new Date(i.expiresAt).toLocaleDateString()}
          </span>
          <Button variant="ghost" onClick={() => api(`/workspace/invites/${i.id}`, { method: "DELETE" }).then(list.reload, (err) => onError(errorMessage(err)))}>
            Revoke
          </Button>
        </div>
      ))}
    </div>
  );
}
