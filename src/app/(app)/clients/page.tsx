"use client";

import { useState, type FormEvent } from "react";
import { api, can, errorMessage, type ChatSummary, type Client, type Contact, type WorkspaceInfo } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { useMe } from "@/components/AppShell";
import { ChatSettings, PersonEditor } from "@/components/people";
import { CopyButton } from "@/components/CopyButton";
import { Button, Card, Empty, ErrorText, Spinner, inputClass, timeAgo } from "@/components/ui";

export default function ClientsPage() {
  const me = useMe();
  const isOwner = can(me, "settings");
  const clients = useApi<{ clients: Client[] }>("/directory/clients");
  const chats = useApi<{ conversations: ChatSummary[] }>("/directory/conversations?type=group", 20000);
  const people = useApi<{ contacts: Contact[] }>("/directory/contacts");
  const ws = useApi<WorkspaceInfo>("/workspace");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);

  const reloadAll = () => {
    clients.reload();
    chats.reload();
    people.reload();
  };

  async function run(fn: () => Promise<unknown>, done?: string) {
    setBusy(true);
    setError("");
    setSaved("");
    try {
      await fn();
      if (done) setSaved(done);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
      reloadAll();
      ws.reload();
    }
  }

  if (!clients.data || !chats.data || !people.data || !ws.data) {
    const err = clients.error || chats.error || people.error || ws.error;
    return err ? <ErrorText>{err}</ErrorText> : <Spinner />;
  }
  const clientList = clients.data.clients;

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div>
        <h1 className="text-[26px] leading-[1.15] font-semibold tracking-[-0.02em]">Clients</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Link each client&apos;s group chat to the client. Everyone in that group then counts as their staff, and investigations only look at that client&apos;s data.
        </p>
      </div>
      <ErrorText>{error}</ErrorText>
      {saved && <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{saved}</p>}

      <Card title="Group chats">
        {chats.data.conversations.length === 0 ? (
          <Empty title="No group chats yet">Add your bot to a client&apos;s Telegram group and make it an admin, so it can read messages. The group shows up here after the first message.</Empty>
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {chats.data.conversations.map((c) => (
              <li key={c.id} className="grid items-center gap-2 py-3 sm:grid-cols-2">
                <div>
                  <p className="font-medium">{c.title ?? "Group chat"}</p>
                  <p className="text-xs text-zinc-500">
                    {c.openIssues} open issue{c.openIssues === 1 ? "" : "s"} · last message {timeAgo(c.lastMessageAt)}
                  </p>
                </div>
                <ChatSettings chat={c} clients={clientList} onSaved={reloadAll} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Clients">
        <div className="flex flex-col gap-3">
          {clientList.length > 0 && (
            <ul className="flex flex-col divide-y divide-line text-sm">
              {clientList.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-2 py-2">
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-zinc-500">
                      {c.externalRef ? `ID in your database: ${c.externalRef}` : "No database ID"} · {c.chats ?? 0} chat(s) · {c.people ?? 0} person(s)
                    </p>
                  </div>
                  <label className="flex items-center gap-1 text-xs text-zinc-600" title="Instant 'we got this' reply when a new issue comes in">
                    Acknowledge
                    <select
                      className="rounded border border-zinc-300 bg-white px-1 py-0.5 text-xs"
                      value={c.ackEnabled === null ? "default" : c.ackEnabled ? "on" : "off"}
                      disabled={busy}
                      onChange={(e) => {
                        const v = e.target.value;
                        void run(() => api(`/directory/clients/${c.id}`, { method: "PATCH", body: { ackEnabled: v === "default" ? null : v === "on" } }), "Saved.");
                      }}
                    >
                      <option value="default">Workspace setting ({ws.data?.workspace.ackEnabled === false ? "off" : "on"})</option>
                      <option value="on">On</option>
                      <option value="off">Off</option>
                    </select>
                  </label>
                  <InviteLink client={c} />
                  <Button
                    variant="ghost"
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm(`Remove ${c.name}? Its chats and people are unlinked, not deleted.`)) void run(() => api(`/directory/clients/${c.id}`, { method: "DELETE" }), "Client removed.");
                    }}
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <form
            className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"
            onSubmit={(e: FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              const form = e.currentTarget;
              const data = new FormData(form);
              const name = String(data.get("name") ?? "").trim();
              const externalRef = String(data.get("externalRef") ?? "").trim();
              if (!name) return;
              void run(async () => {
                await api("/directory/clients", { method: "POST", body: { name, externalRef: externalRef || null } });
                form.reset();
              }, "Client added.");
            }}
          >
            <input name="name" required maxLength={120} placeholder="Client name, e.g. Acme Gadgets" className={inputClass} />
            <input name="externalRef" maxLength={200} placeholder="Its ID in your database, e.g. 1" className={inputClass} />
            <Button type="submit" disabled={busy}>
              Add client
            </Button>
          </form>
        </div>
      </Card>

      <Card title="How to find a client's data">
        <form
          className="flex flex-col gap-2"
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const hint = String(new FormData(e.currentTarget).get("hint") ?? "").trim();
            void run(() => api("/workspace", { method: "PATCH", body: { clientScopeHint: hint || null } }), "Saved.");
          }}
        >
          <p className="text-sm text-zinc-600">Tell the agent where your database stores which client a row belongs to.</p>
          <input
            name="hint"
            defaultValue={ws.data.workspace.clientScopeHint ?? ""}
            maxLength={500}
            disabled={!isOwner}
            placeholder="e.g. orders.merchant_id and customers.merchant_id"
            className={inputClass}
          />
          <div>
            <Button type="submit" variant="secondary" disabled={!isOwner || busy}>
              Save
            </Button>
            {!isOwner && <span className="ml-2 text-xs text-zinc-500">Only owners and admins can change this.</span>}
          </div>
        </form>
      </Card>

      <Card title="How to recognise a person">
        <form
          className="flex flex-col gap-2"
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const hint = String(new FormData(e.currentTarget).get("idhint") ?? "").trim();
            void run(() => api("/workspace", { method: "PATCH", body: { identityLookupHint: hint || null } }), "Saved.");
          }}
        >
          <p className="text-sm text-zinc-600">
            If your database stores people&apos;s Telegram details, say where. The agent then suggests who wrote in, and you confirm with one click.
          </p>
          <input
            name="idhint"
            defaultValue={ws.data.workspace.identityLookupHint ?? ""}
            maxLength={500}
            disabled={!isOwner}
            placeholder="e.g. customers.telegram_username matches the Telegram username"
            className={inputClass}
          />
          <div>
            <Button type="submit" variant="secondary" disabled={!isOwner || busy}>
              Save
            </Button>
          </div>
        </form>
      </Card>

      <Card title="People">
        {people.data.contacts.length === 0 ? (
          <p className="text-sm text-zinc-500">Everyone who writes to your bot appears here.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {people.data.contacts.map((p) => (
              <PersonEditor key={`${p.id}-${p.role}-${p.client?.id}-${p.verified}`} person={p} clients={clientList} onSaved={() => run(async () => undefined, "Saved.")} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/** A link the client's owner shares with their team: whoever opens it counts as this client's staff (7 days). */
function InviteLink({ client }: { client: Client }) {
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  async function make() {
    setError("");
    try {
      setLink((await api<{ url: string }>(`/directory/clients/${client.id}/invite-link`, { method: "POST", body: {} })).url);
    } catch (err) {
      setError(errorMessage(err));
    }
  }
  async function turnOff() {
    if (!window.confirm(`Turn off every invite link for ${client.name}? People already linked stay linked.`)) return;
    await api(`/directory/clients/${client.id}/invite-links`, { method: "DELETE" }).catch((err) => setError(errorMessage(err)));
    setLink("");
  }
  return (
    <div className="ml-auto flex flex-col items-end gap-1 text-xs">
      {link ? (
        <span className="flex items-center gap-1">
          <code className="max-w-56 truncate">{link}</code> <CopyButton text={link} />
          <button type="button" className="text-zinc-500 underline" onClick={turnOff}>
            Turn off
          </button>
        </span>
      ) : (
        <button type="button" className="text-zinc-600 underline" onClick={make} title="Share with their team: whoever opens it within 7 days counts as their staff">
          Invite link for their team
        </button>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
