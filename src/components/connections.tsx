"use client";

import { useState, type FormEvent } from "react";
import { api, can, errorMessage, type Client, type Connections, type HelpdeskKind, type Repo, type SlackChannel } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { useMe } from "@/components/AppShell";
import { CopyButton } from "@/components/CopyButton";
import { Badge, Button, ErrorText, Spinner, inputClass } from "@/components/ui";

// Step 8: Slack, helpdesks and issue trackers on the Integrations page; WhatsApp (Roadmap §1).

function useRun(onChange: () => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}

const field = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) ?? "").trim() || undefined;

// ---------------------------------------------------------------------------------------------
// Slack

export function SlackPanel({ data, onChange }: { data: Connections; onChange: () => void }) {
  const me = useMe();
  const editable = can(me, "integrations");
  const { busy, error, run } = useRun(onChange);
  const slack = data.slack.find((s) => s.status === "active");

  if (slack) {
    return (
      <div className="flex flex-col gap-3 text-sm">
        <div className="flex items-center justify-between">
          <span>
            <Badge value="present" label="Connected" /> {slack.teamName ?? slack.teamId}
          </span>
          {editable && (
            <Button variant="ghost" disabled={busy} onClick={() => window.confirm("Disconnect Slack? Messages stop arriving.") && run(() => api(`/connections/slack/${slack.id}`, { method: "DELETE" }))}>
              Disconnect
            </Button>
          )}
        </div>
        <ErrorText>{error}</ErrorText>
        <SlackChannels slackId={slack.id} editable={editable} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="text-zinc-600">Client channels (Slack Connect too) become issues, and your team channel gets the same cards and buttons as the Telegram team group. The app is yours: Chattaloop only gets its token.</p>
      <ol className="flex list-decimal flex-col gap-2 pl-5 text-zinc-700">
        <li>
          At <a className="underline" href="https://api.slack.com/apps?new_app=1" target="_blank" rel="noreferrer">api.slack.com/apps</a>, choose <b>Create New App</b>, <b>From a manifest</b>, your workspace, and paste this:
          <div className="mt-2 flex items-start gap-2">
            <pre className="max-h-48 flex-1 overflow-auto rounded-md bg-ink p-3 text-xs text-zinc-100">{JSON.stringify(data.slackManifest, null, 2)}</pre>
            <CopyButton text={JSON.stringify(data.slackManifest, null, 2)} />
          </div>
        </li>
        <li>
          <b>Install to Workspace</b>. Then copy the <b>Bot User OAuth Token</b> (OAuth and Permissions) and the <b>Signing Secret</b> (Basic Information).
        </li>
        <li>Invite the app to your team channel and to client channels (<code>/invite @Chattaloop</code>).</li>
      </ol>
      <form
        className="flex flex-col gap-2"
        onSubmit={(e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          const f = e.currentTarget;
          void run(() => api("/connections/slack", { method: "POST", body: { botToken: field(f, "botToken"), signingSecret: field(f, "signingSecret") } }));
        }}
      >
        <input name="botToken" placeholder="xoxb-…" autoComplete="off" required disabled={!editable} className={inputClass} />
        <input name="signingSecret" placeholder="Signing secret" autoComplete="off" required disabled={!editable} className={inputClass} />
        <div>
          <Button type="submit" disabled={busy || !editable}>
            {busy ? "Checking…" : "Connect Slack"}
          </Button>
        </div>
        <ErrorText>{error}</ErrorText>
      </form>
    </div>
  );
}

function SlackChannels({ slackId, editable }: { slackId: string; editable: boolean }) {
  const channels = useApi<{ channels: SlackChannel[] }>(`/connections/slack/${slackId}/channels`);
  const clients = useApi<{ clients: Client[] }>("/directory/clients");
  const { busy, error, run } = useRun(channels.reload);
  if (!channels.data) return channels.error ? <ErrorText>{channels.error}</ErrorText> : <Spinner />;
  if (!channels.data.channels.length) return <p className="text-zinc-500">The app isn&apos;t in any channel yet. Invite it with /invite @Chattaloop.</p>;

  function set(c: SlackChannel, value: string) {
    const body = value === "internal" ? { audience: "internal" } : value === "customer" ? { audience: "customer", clientId: null } : { audience: "customer", clientId: value };
    void run(() => api(`/connections/slack/${slackId}/channels/${c.id}`, { method: "PUT", body }));
  }

  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs text-zinc-500">What each channel is:</p>
      {channels.data.channels.map((c) => (
        <div key={c.id} className="flex items-center justify-between gap-2 border-t border-line py-1.5">
          <span>
            #{c.name} {c.isShared && <Badge value="unknown" label="Slack Connect" />}
          </span>
          <select
            className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs"
            disabled={!editable || busy}
            value={c.audience === "internal" ? "internal" : (c.client?.id ?? (c.audience ? "customer" : ""))}
            onChange={(e) => set(c, e.target.value)}
          >
            <option value="" disabled>
              Not set (treated as customers)
            </option>
            <option value="internal">Our team channel (alerts and buttons)</option>
            <option value="customer">Customers, no specific client</option>
            {(clients.data?.clients ?? []).map((cl) => (
              <option key={cl.id} value={cl.id}>
                Client: {cl.name}
              </option>
            ))}
          </select>
        </div>
      ))}
      <ErrorText>{error}</ErrorText>
      <p className="text-xs text-zinc-500">Buttons in Slack work for members whose Slack email matches their Chattaloop login.</p>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Helpdesks

const HELPDESKS: Array<{ kind: HelpdeskKind; label: string; fields: Array<{ name: string; placeholder: string }> }> = [
  {
    kind: "zendesk",
    label: "Zendesk",
    fields: [
      { name: "domain", placeholder: "Subdomain (acme for acme.zendesk.com)" },
      { name: "email", placeholder: "Agent email" },
      { name: "apiToken", placeholder: "API token (Admin Center, Apps and integrations, Zendesk API)" },
    ],
  },
  {
    kind: "intercom",
    label: "Intercom",
    fields: [
      { name: "apiToken", placeholder: "Access token (Developer Hub, your app, Authentication)" },
      { name: "clientSecret", placeholder: "Client secret (Developer Hub, your app, Basic information)" },
    ],
  },
  {
    kind: "freshdesk",
    label: "Freshdesk",
    fields: [
      { name: "domain", placeholder: "acme.freshdesk.com" },
      { name: "apiKey", placeholder: "API key (Profile settings)" },
    ],
  },
  { kind: "hubspot", label: "HubSpot", fields: [{ name: "apiToken", placeholder: "Private app token (scopes: tickets, crm.objects.contacts.read)" }] },
];

interface HelpdeskCreated {
  webhookUrl: string;
  webhookSecret: string | null;
  setup: { steps: string[]; payload: string | null };
  connectedAs: string | null;
}

export function HelpdeskPanel({ data, onChange }: { data: Connections; onChange: () => void }) {
  const me = useMe();
  const editable = can(me, "integrations");
  const { busy, error, run } = useRun(onChange);
  const [kind, setKind] = useState<HelpdeskKind>("zendesk");
  const [created, setCreated] = useState<HelpdeskCreated | null>(null);
  const spec = HELPDESKS.find((h) => h.kind === kind)!;
  const connected = data.helpdesks.filter((h) => h.status === "active");

  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="text-zinc-600">New tickets become issues. Findings and a suggested reply go back to the ticket as a private note; your team sends the reply from the helpdesk. Nothing reaches the customer from Chattaloop.</p>
      {connected.map((h) => (
        <div key={h.id} className="flex flex-col gap-2 rounded-md border border-line p-3">
          <div className="flex items-center justify-between">
            <span>
              <Badge value="present" label="Connected" /> {h.label} {h.domain && <span className="text-zinc-500">{h.domain}</span>}
            </span>
            {editable && (
              <Button variant="ghost" disabled={busy} onClick={() => window.confirm(`Disconnect ${h.label}?`) && run(() => api(`/connections/helpdesks/${h.id}`, { method: "DELETE" }))}>
                Disconnect
              </Button>
            )}
          </div>
          <label className="flex items-start gap-2">
            <input type="checkbox" className="mt-1" checked={h.autoNote} disabled={!editable || busy} onChange={(e) => run(() => api(`/connections/helpdesks/${h.id}`, { method: "PATCH", body: { autoNote: e.target.checked } }))} />
            <span>Add the private note as soon as the investigation finishes (otherwise a person approves it first)</span>
          </label>
          <details>
            <summary className="cursor-pointer text-zinc-500">Webhook setup</summary>
            <SetupSteps url={h.webhookUrl} secret={null} setup={h.setup} />
          </details>
        </div>
      ))}

      {created && (
        <div className="rounded-md bg-emerald-50 p-3">
          <p className="font-medium text-emerald-900">Connected{created.connectedAs ? ` as ${created.connectedAs}` : ""}. Now set up the webhook:</p>
          <SetupSteps url={created.webhookUrl} secret={created.webhookSecret} setup={created.setup} />
        </div>
      )}

      {editable && (
        <form
          className="flex flex-col gap-2 border-t border-line pt-3"
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const f = e.currentTarget;
            const body: Record<string, unknown> = { kind };
            for (const x of spec.fields) body[x.name] = field(f, x.name);
            void run(async () => {
              setCreated(await api<HelpdeskCreated>("/connections/helpdesks", { method: "POST", body }));
              f.reset();
            });
          }}
        >
          <select className={inputClass} value={kind} onChange={(e) => setKind(e.target.value as HelpdeskKind)}>
            {HELPDESKS.map((h) => (
              <option key={h.kind} value={h.kind}>
                {h.label}
              </option>
            ))}
          </select>
          {spec.fields.map((x) => (
            <input key={`${kind}-${x.name}`} name={x.name} placeholder={x.placeholder} autoComplete="off" required className={inputClass} />
          ))}
          <div>
            <Button type="submit" disabled={busy}>
              {busy ? "Checking…" : `Connect ${spec.label}`}
            </Button>
          </div>
        </form>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

function SetupSteps({ url, secret, setup }: { url: string; secret: string | null; setup: { steps: string[]; payload: string | null } }) {
  return (
    <div className="mt-2 flex flex-col gap-2 text-sm">
      <div className="flex items-center gap-2">
        <span className="text-zinc-500">URL</span>
        <code className="min-w-0 flex-1 truncate rounded bg-white px-1 text-xs">{url}</code>
        <CopyButton text={url} />
      </div>
      {secret && (
        <div className="flex items-center gap-2">
          <span className="text-zinc-500">Secret</span>
          <code className="min-w-0 flex-1 truncate rounded bg-white px-1 text-xs">{secret}</code>
          <CopyButton text={secret} />
        </div>
      )}
      {secret && <p className="text-xs text-zinc-500">Shown once. Connect again to get a new one.</p>}
      <ol className="list-decimal pl-5">
        {setup.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      {setup.payload && (
        <div className="flex items-center gap-2">
          <span className="text-zinc-500">Body</span>
          <code className="rounded bg-white px-1 text-xs">{setup.payload}</code>
          <CopyButton text={setup.payload} />
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Issue trackers

export function TrackerPanel({ data, repos, onChange }: { data: Connections; repos: Repo[]; onChange: () => void }) {
  const me = useMe();
  const editable = can(me, "integrations");
  const { busy, error, run } = useRun(onChange);
  const [kind, setKind] = useState<"linear" | "jira" | "github">("linear");
  const connected = data.trackers.filter((t) => t.status === "active");

  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="text-zinc-600">&quot;Create ticket&quot; on an issue sends the summary, findings and a link back. When the fix goes live, Chattaloop comments on the ticket.</p>
      {connected.map((t) => (
        <div key={t.id} className="flex items-center justify-between">
          <span>
            <Badge value="present" label="Connected" /> {t.label} <span className="text-zinc-500">{String(t.settings.target ?? t.settings.fullName ?? "")}</span>
          </span>
          {editable && (
            <Button variant="ghost" disabled={busy} onClick={() => run(() => api(`/connections/trackers/${t.id}`, { method: "DELETE" }))}>
              Disconnect
            </Button>
          )}
        </div>
      ))}
      {editable && (
        <form
          className="flex flex-col gap-2 border-t border-line pt-3"
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const f = e.currentTarget;
            const names = kind === "linear" ? ["apiKey", "teamId"] : kind === "jira" ? ["site", "email", "apiKey", "projectKey", "issueType"] : ["repositoryId"];
            const body: Record<string, unknown> = { kind };
            for (const n of names) body[n] = field(f, n);
            void run(async () => {
              await api("/connections/trackers", { method: "POST", body });
              f.reset();
            });
          }}
        >
          <select className={inputClass} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            <option value="linear">Linear</option>
            <option value="jira">Jira</option>
            <option value="github">GitHub Issues</option>
          </select>
          {kind === "linear" && (
            <>
              <input name="apiKey" placeholder="Personal API key (Settings, Security and access)" autoComplete="off" required className={inputClass} />
              <input name="teamId" placeholder="Team id (Settings, Teams, the team, copy id)" required className={inputClass} />
            </>
          )}
          {kind === "jira" && (
            <>
              <input name="site" placeholder="acme.atlassian.net" required className={inputClass} />
              <input name="email" placeholder="Atlassian account email" required className={inputClass} />
              <input name="apiKey" placeholder="API token (id.atlassian.com, Security, API tokens)" autoComplete="off" required className={inputClass} />
              <input name="projectKey" placeholder="Project key (e.g. SUP)" required className={inputClass} />
              <input name="issueType" placeholder="Issue type (default Bug)" className={inputClass} />
            </>
          )}
          {kind === "github" && (
            <>
              <select name="repositoryId" required className={inputClass} defaultValue="">
                <option value="" disabled>
                  Repository for issues
                </option>
                {repos.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.fullName}
                  </option>
                ))}
              </select>
              <p className="text-xs text-zinc-500">The Chattaloop GitHub App needs the Issues (read and write) permission for this.</p>
            </>
          )}
          <div>
            <Button type="submit" disabled={busy}>
              {busy ? "Checking…" : "Connect"}
            </Button>
          </div>
        </form>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// WhatsApp (Chattaloop's own number)

export function WhatsAppPanel({ data, onChange }: { data: Connections; onChange: () => void }) {
  const me = useMe();
  const editable = can(me, "integrations");
  const { busy, error, run } = useRun(onChange);
  const wa = data.whatsapp;

  if (!wa.available) {
    return <p className="text-sm text-zinc-500">WhatsApp isn&apos;t set up on this Chattaloop server yet.</p>;
  }

  if (!wa.connected) {
    return (
      <div className="flex flex-col gap-3 text-sm">
        <p className="text-zinc-600">
          Customers message Chattaloop&apos;s WhatsApp number{wa.number ? ` (${wa.number})` : ""} through your support link, and each chat becomes an issue for your team. Nothing to set up at Meta.
        </p>
        <div>
          <Button disabled={busy || !editable} onClick={() => run(() => api("/connections/whatsapp", { method: "POST" }))}>
            {busy ? "Turning on…" : "Turn on WhatsApp"}
          </Button>
        </div>
        <ErrorText>{error}</ErrorText>
      </div>
    );
  }

  const c = wa.connected;
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex items-center justify-between">
        <span>
          <Badge value="present" label="On" /> {wa.number ?? "Chattaloop's number"}
        </span>
        {editable && (
          <Button variant="ghost" disabled={busy} onClick={() => window.confirm("Turn off WhatsApp? People who used your link stop reaching you.") && run(() => api("/connections/whatsapp", { method: "DELETE" }))}>
            Turn off
          </Button>
        )}
      </div>
      {c.link ? (
        <div className="flex flex-col gap-1">
          <span className="text-zinc-600">Your support link. Put it on your site, app or emails; opening it starts a chat with your team:</span>
          <div className="flex items-start gap-2">
            <code className="flex-1 break-all rounded-md bg-zinc-50 p-2 text-xs">{c.link}</code>
            <CopyButton text={c.link} />
          </div>
        </div>
      ) : (
        <ErrorText>Couldn&apos;t load the number from Meta, so the link isn&apos;t available right now.</ErrorText>
      )}
      <label className="flex items-start gap-2">
        <input type="checkbox" className="mt-1" checked={c.listenOnly} disabled={!editable || busy} onChange={(e) => run(() => api("/connections/whatsapp", { method: "PATCH", body: { listenOnly: e.target.checked } }))} />
        <span>Listen only: send one &quot;we got your message&quot;, then your team replies from its usual channel (not from Chattaloop).</span>
      </label>
      <p className="text-xs text-zinc-500">
        WhatsApp allows replies only within 24 hours of the customer&apos;s last message. Customers write to you one-to-one; group chats aren&apos;t possible on this number.
      </p>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
