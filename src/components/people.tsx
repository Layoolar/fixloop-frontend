"use client";

import { useState } from "react";
import { api, errorMessage, type Client, type Contact, type ContactRole, type TrustLevel } from "@/lib/api";
import { Button, ErrorText, inputClass } from "@/components/ui";

export const TRUST_LABEL: Record<TrustLevel, string> = {
  internal: "Your team",
  client_staff: "Client staff",
  verified_customer: "Verified customer",
  unverified: "Not verified",
};

export const TRUST_HELP: Record<TrustLevel, string> = {
  internal: "The agent may share technical details. Replies are written to a teammate.",
  client_staff: "The agent shares only this client's data.",
  verified_customer: "The agent shares only this person's own records.",
  unverified: "The agent shares no account details until someone is linked or verified. WooCommerce orders are checked by order number and contact instead.",
};

const ROLE_LABEL: Record<ContactRole, string> = {
  unknown: "Unknown",
  end_customer: "End customer",
  client_staff: "Client staff",
  internal: "Our team",
};

/** One person from the people directory: who they are, which client, and whether a support agent vouched for them. */
export function PersonEditor({ person, clients, onSaved }: { person: Contact; clients: Client[]; onSaved: () => void }) {
  const [role, setRole] = useState<ContactRole>(person.role);
  const [clientId, setClientId] = useState(person.client?.id ?? "");
  const [customerRef, setCustomerRef] = useState(person.customerRef ?? "");
  const [verified, setVerified] = useState(person.verified);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dirty =
    role !== person.role || clientId !== (person.client?.id ?? "") || customerRef.trim() !== (person.customerRef ?? "") || verified !== person.verified;

  async function save() {
    setBusy(true);
    setError("");
    try {
      await api(`/directory/contacts/${person.id}`, {
        method: "PATCH",
        body: { role, clientId: clientId || null, customerRef: customerRef.trim() || null, verified },
      });
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-md border border-zinc-200 p-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium">
          {person.name ?? "Unknown"} {person.username && <span className="font-normal text-zinc-500">@{person.username}</span>}
        </span>
        {person.verified && <span className="text-xs text-emerald-700">verified</span>}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-xs text-zinc-500">Who is this?</span>
          <select className={inputClass} value={role} onChange={(e) => setRole(e.target.value as ContactRole)}>
            {Object.entries(ROLE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        {role === "client_staff" && (
          <label className="flex flex-col gap-1">
            <span className="text-xs text-zinc-500">Works at</span>
            <select className={inputClass} value={clientId} onChange={(e) => setClientId(e.target.value)}>
              <option value="">Pick a client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {role === "end_customer" && (
          <label className="flex flex-col gap-1">
            <span className="text-xs text-zinc-500">Their customer id or email in your database</span>
            <input className={inputClass} value={customerRef} maxLength={200} onChange={(e) => setCustomerRef(e.target.value)} placeholder="e.g. 1 or ada@example.test" />
          </label>
        )}
      </div>
      {role === "end_customer" && (
        <label className="flex items-center gap-2 text-xs text-zinc-600">
          <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />I checked that this person really is this customer
        </label>
      )}
      <ErrorText>{error}</ErrorText>
      {dirty && (
        <div>
          <Button variant="secondary" disabled={busy || (role === "client_staff" && !clientId)} onClick={save}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      )}
    </div>
  );
}

/** Which client a group chat belongs to, or whether it is the customer's own team chat. */
export function ChatSettings({
  chat,
  clients,
  onSaved,
}: {
  chat: { id: string; audience: "customer" | "internal"; client: { id: string } | null };
  clients: Client[];
  onSaved: () => void;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const value = chat.audience === "internal" ? "internal" : (chat.client?.id ?? "");

  async function change(v: string) {
    setBusy(true);
    setError("");
    try {
      await api(`/directory/conversations/${chat.id}`, {
        method: "PATCH",
        body: v === "internal" ? { audience: "internal", clientId: null } : { audience: "customer", clientId: v || null },
      });
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <select className={inputClass} value={value} disabled={busy} onChange={(e) => change(e.target.value)}>
        <option value="">Not linked to a client</option>
        {clients.map((c) => (
          <option key={c.id} value={c.id}>
            Client: {c.name}
          </option>
        ))}
        <option value="internal">Our own team (internal)</option>
      </select>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
