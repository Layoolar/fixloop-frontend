"use client";

import Link from "next/link";
import { DemoButton } from "@/components/polish";
import QRCode from "qrcode";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { api, errorMessage, uploadFile, type Connections, type Integrations, type Shop, type SiteImport } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { PRODUCT } from "@/lib/product";
import { CopyButton } from "@/components/CopyButton";
import { ShopDone, tryChatUrl } from "@/components/shop";
import { Button, ErrorText, inputClass } from "@/components/ui";

// Level 1 of easy setup (Easy-Setup-Plan §3): start answering without GitHub.
// Channel tiles, "Teach Chattaloop about your product", "Try it now" and "You're live".

export interface SupportLink {
  channel: "WhatsApp" | "Telegram" | "Chat box";
  url: string;
}

/** The links customers use to reach the team, from whatever is connected. */
export function supportLinks(integ: Integrations, conns: Connections | null, shop: Shop | null): SupportLink[] {
  const out: SupportLink[] = [];
  const wa = conns?.whatsapp.connected?.link;
  if (wa) out.push({ channel: "WhatsApp", url: wa });
  const tg = integ.telegram.find((t) => t.status === "active" && t.startLink)?.startLink;
  if (tg) out.push({ channel: "Telegram", url: tg });
  if (shop?.chat.enabled) out.push({ channel: "Chat box", url: tryChatUrl(shop) });
  return out;
}

/** A QR code for a link, drawn in the browser (the link never leaves the page). */
export function Qr({ value, size = 168, label }: { value: string; size?: number; label: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let live = true;
    QRCode.toString(value, { type: "svg", margin: 1, errorCorrectionLevel: "M" }).then(
      (s) => live && setSvg(s),
      () => live && setSvg(""),
    );
    return () => {
      live = false;
    };
  }, [value]);
  if (!svg) return <div style={{ width: size, height: size }} className="animate-pulse rounded bg-zinc-100" />;
  // The SVG comes from the qrcode library for our own link, not from user input.
  return <div role="img" aria-label={label} style={{ width: size, height: size }} className="rounded border border-zinc-200 bg-white p-1" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function Tile({ title, text, done, children }: { title: string; text: string; done?: boolean; children: ReactNode }) {
  return (
    <div className={`flex flex-col gap-3 rounded-lg border p-4 ${done ? "border-emerald-300 bg-emerald-50" : "border-zinc-200 bg-white"}`}>
      <div>
        <p className="font-semibold">
          {done && "✓ "}
          {title}
        </p>
        <p className="text-sm text-zinc-600">{text}</p>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

/** "Where do your customers message you?" Big tiles; technical options stay on the Integrations page. */
export function ChannelTiles({ integ, conns, shop, onChange }: { integ: Integrations; conns: Connections | null; shop: Shop | null; onChange: () => void }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const tgActive = integ.telegram.find((t) => t.status === "active");
  const waOn = !!conns?.whatsapp.connected;
  const slackOn = !!conns?.slack.some((s) => s.status === "active");
  const helpdeskOn = !!conns?.helpdesks.some((h) => h.status === "active");

  async function run(key: string, fn: () => Promise<unknown>) {
    setBusy(key);
    setError("");
    try {
      await fn();
      onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  const more = (href: string, text = "More options") => (
    <Link href={href} className="text-sm text-zinc-600 underline">
      {text}
    </Link>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Tile title="WhatsApp" text={`Customers message ${PRODUCT.name}'s WhatsApp number through your link. Nothing to set up at Meta.`} done={waOn}>
          {waOn ? (
            <span className="text-sm text-emerald-800">On</span>
          ) : conns?.whatsapp.available ? (
            <Button disabled={!!busy} onClick={() => run("wa", () => api("/connections/whatsapp", { method: "POST" }))}>
              {busy === "wa" ? "Turning on…" : "Use WhatsApp"}
            </Button>
          ) : (
            <span className="text-sm text-zinc-500">Coming soon on this server</span>
          )}
          {more("/integrations#whatsapp")}
        </Tile>

        <Tile title="Telegram" text={`Customers chat with ${PRODUCT.name}'s Telegram bot through your link. No bot to create.`} done={!!tgActive}>
          {tgActive ? (
            <span className="text-sm text-emerald-800">On{tgActive.kind === "own" ? ` (@${tgActive.botUsername})` : ""}</span>
          ) : integ.sharedBot ? (
            <Button disabled={!!busy} onClick={() => run("tg", () => api("/integrations/telegram/shared", { method: "POST", body: {} }))}>
              {busy === "tg" ? "Turning on…" : "Use Telegram"}
            </Button>
          ) : null}
          {more("/integrations#telegram", integ.sharedBot ? "Use my own bot" : "Connect my own bot")}
        </Tile>

        <Tile title="Slack" text="Customers or your team talk to you in Slack channels, including channels shared with clients." done={slackOn}>
          {slackOn ? (
            <span className="text-sm text-emerald-800">Connected</span>
          ) : conns?.slackOneClick ? (
            <Button
              disabled={!!busy}
              onClick={() =>
                run("slack", async () => {
                  const { url } = await api<{ url: string }>("/connections/slack/install", { method: "POST", body: {} });
                  window.location.assign(url);
                })
              }
            >
              {busy === "slack" ? "Opening Slack…" : "Add to Slack"}
            </Button>
          ) : (
            <Link href="/integrations#slack" className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700">
              Connect Slack
            </Link>
          )}
          {conns?.slackOneClick && !slackOn && more("/integrations#slack", "Use my own Slack app")}
        </Tile>

        <Tile title="Email or helpdesk" text="Zendesk, Intercom, Freshdesk or HubSpot. Pick your tool and follow two short screens." done={helpdeskOn}>
          {helpdeskOn ? (
            <span className="text-sm text-emerald-800">Connected</span>
          ) : (
            <Link href="/integrations#helpdesk" className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700">
              Choose my helpdesk
            </Link>
          )}
        </Tile>

        <div className="grid sm:col-span-2">
          <Tile title="I use WooCommerce" text="Order, product and returns questions answered from your shop, and a chat box on it. You install one WordPress plugin." done={!!shop}>
            <Link href="/setup/shop" className={shop ? "text-sm text-emerald-800 underline" : "rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700"}>
              {shop ? "Connected. See your shop" : "Connect my shop"}
            </Link>
          </Tile>
        </div>
      </div>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

/** "Teach Chattaloop about your product": a website, files, or a few questions and answers. */
export function KnowledgeImport({ onChange }: { onChange: () => void }) {
  const [crawlingNow, setCrawlingNow] = useState(false);
  // Polls only while a read is running (as the server reports it, or just started here).
  const site = useApi<{ site: SiteImport }>("/knowledge/site", crawlingNow ? 3000 : 0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const s = site.data?.site;
  const crawling = s?.status === "crawling";
  const { reload: reloadSite } = site;
  const prevStatus = useRef<string | undefined>(undefined);

  // When a read finishes, the setup status (article count) changes too, and polling stops.
  useEffect(() => {
    const was = prevStatus.current;
    prevStatus.current = s?.status;
    if (was === "crawling" && s && s.status !== "crawling") {
      onChange();
      queueMicrotask(() => setCrawlingNow(false));
    } else if (s?.status === "crawling") {
      queueMicrotask(() => setCrawlingNow(true));
    }
  }, [s, onChange]);

  async function readSite(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const url = String(new FormData(e.currentTarget).get("url") ?? "").trim();
    if (!url) return;
    setBusy("site");
    setError("");
    try {
      await api("/knowledge/site", { method: "POST", body: { url } });
      setCrawlingNow(true);
      reloadSite();
      onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  async function sendFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy("files");
    setError("");
    setNote("");
    let saved = 0;
    try {
      for (const f of Array.from(files).slice(0, 10)) {
        await uploadFile("/knowledge/files", f);
        saved += 1;
      }
      setNote(`Saved ${saved} file${saved === 1 ? "" : "s"}.`);
      onChange();
    } catch (err) {
      setError(`${saved ? `Saved ${saved}, then: ` : ""}${errorMessage(err)}`);
    } finally {
      setBusy("");
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function addFaq(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setBusy("faq");
    setError("");
    setNote("");
    try {
      await api("/knowledge/faqs", { method: "POST", body: { question: String(data.get("question") ?? "").trim(), answer: String(data.get("answer") ?? "").trim() } });
      form.reset();
      setNote("Question saved. Add another, or go to the next step.");
      onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={readSite} className="flex flex-col gap-2">
        <label htmlFor="site-url" className="font-medium">
          Your website or help center
        </label>
        <div className="flex flex-wrap gap-2">
          <input id="site-url" name="url" type="text" inputMode="url" placeholder="yourcompany.com" defaultValue={s?.url ?? ""} className={`${inputClass} min-w-64 flex-1`} required maxLength={500} />
          <Button type="submit" className="px-4 py-2 text-base" disabled={!!busy || crawling}>
            {crawling ? "Reading…" : s?.status === "done" ? "Read again" : "Read my website"}
          </Button>
        </div>
        {crawling ? (
          <p className="flex items-center gap-2 text-sm text-zinc-600">
            <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-amber-400" /> Reading your public pages. This takes up to 2 minutes; you can keep going meanwhile.
          </p>
        ) : s?.status === "done" ? (
          <p className="text-sm text-emerald-800">✓ Read {s.pages ?? 0} page{s.pages === 1 ? "" : "s"} from your website.</p>
        ) : s?.status === "failed" ? (
          <p className="text-sm text-red-700">{s.error}</p>
        ) : (
          <p className="text-sm text-zinc-500">We only read public pages on the same site, and skip pages the site asks robots not to read.</p>
        )}
      </form>

      <div className="flex flex-col gap-2">
        <p className="font-medium">Or upload files</p>
        <p className="text-sm text-zinc-600">PDF, Word (.docx) or text: price lists, policies, guides. Up to 10 MB each.</p>
        <div className="flex items-center gap-2">
          <label className={`inline-block cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 focus-within:ring-2 focus-within:ring-zinc-400 ${busy ? "pointer-events-none opacity-50" : ""}`}>
            Choose files
            <input ref={fileRef} type="file" multiple accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" className="sr-only" disabled={!!busy} onChange={(e) => sendFiles(e.target.files)} />
          </label>
          {busy === "files" && <span className="text-sm text-zinc-500">Uploading…</span>}
        </div>
      </div>

      <form onSubmit={addFaq} className="flex flex-col gap-2">
        <p className="font-medium">Or type a question customers often ask</p>
        <input name="question" placeholder="Question, e.g. How long does delivery take?" className={inputClass} required minLength={3} maxLength={200} aria-label="Question" />
        <textarea name="answer" placeholder="Your answer" rows={3} className={inputClass} required maxLength={5000} aria-label="Answer" />
        <div>
          <Button type="submit" variant="secondary" disabled={!!busy}>
            {busy === "faq" ? "Saving…" : "Save question"}
          </Button>
        </div>
      </form>

      {note && <p className="text-sm text-emerald-800">{note}</p>}
      <ErrorText>{error}</ErrorText>
      <p className="text-sm text-zinc-500">
        See and edit everything {PRODUCT.name} knows on the{" "}
        <Link href="/knowledge" className="underline">
          Knowledge
        </Link>{" "}
        page.
      </p>
    </div>
  );
}

/** "Try it now": message yourself a test question and watch it arrive. */
export function TryIt({ links, done }: { links: SupportLink[]; done: boolean }) {
  const [pick, setPick] = useState(0);
  const link = links[pick] ?? links[0];
  const latest = useApi<{ issues: Array<{ id: string; summary: string | null; pendingDrafts: number; lastMessage: { text: string } | null }> }>("/issues?limit=1", done ? 5000 : 0);
  const issue = latest.data?.issues[0];

  if (!link) return <p className="text-zinc-700">Choose where your customers message you first.</p>;
  return (
    <div className="flex flex-col gap-4">
      {links.length > 1 && (
        <div className="flex gap-2" role="tablist" aria-label="Channel">
          {links.map((l, i) => (
            <button key={l.channel} type="button" role="tab" aria-selected={i === pick} onClick={() => setPick(i)} className={`rounded-full px-3 py-1 text-sm ${i === pick ? "bg-zinc-900 text-white" : "bg-zinc-100"}`}>
              {l.channel}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-5">
        <Qr value={link.url} label={`QR code that opens ${link.channel}`} />
        <div className="flex max-w-sm flex-col gap-2">
          <p className="text-zinc-700">
            Scan this with your phone, or open the link, and send a question a customer might ask, like “How long does delivery take?”.
          </p>
          <div>
            <a href={link.url} target="_blank" rel="noreferrer" className="inline-block rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700">
              Message yourself a test question ↗
            </a>
          </div>
        </div>
      </div>
      {done ? (
        issue ? (
          <div className="flex flex-col gap-1 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p className="font-medium text-emerald-900">✓ It arrived{issue.lastMessage ? `: “${issue.lastMessage.text.slice(0, 120)}”` : ""}</p>
            <p className="text-sm text-emerald-900">{issue.pendingDrafts ? "A suggested answer is waiting for you to approve." : "A suggested answer appears in a few seconds."}</p>
            <div>
              <Link href={`/issues/${issue.id}`} className="text-sm font-medium text-emerald-900 underline">
                Open it
              </Link>
            </div>
          </div>
        ) : null
      ) : (
        <p className="flex items-center gap-2 text-sm text-zinc-600">
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-amber-400" /> Waiting for your message…
        </p>
      )}
      {!issue && (
        <div className="flex flex-col gap-1 border-t border-zinc-100 pt-3">
          <p className="text-sm text-zinc-600">No phone handy? See what it looks like with two sample conversations.</p>
          <DemoButton />
        </div>
      )}
    </div>
  );
}

/** "You're live": the support link to share, then the Level 2 offer. */
export function LiveScreen({ links, shop, onConnectApp, level2Done }: { links: SupportLink[]; shop: Shop | null; onConnectApp: () => void; level2Done: boolean }) {
  return (
    <>
    <section className="flex flex-col gap-5 rounded-lg border border-emerald-200 bg-emerald-50 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-emerald-900">You&apos;re live</h2>
        <p className="text-emerald-900">Customer messages arrive in your inbox with a suggested answer. You approve every answer before it&apos;s sent.</p>
      </div>
      {links.filter((l) => l.channel !== "Chat box").map((l) => (
        <div key={l.channel} className="flex flex-wrap items-center gap-4 rounded-md bg-white p-4">
          <Qr value={l.url} size={112} label={`QR code for your ${l.channel} support link`} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="font-medium">Your {l.channel} support link</p>
            <p className="truncate text-sm text-zinc-600">{l.url}</p>
            <p className="text-sm text-zinc-500">Put it on your website, emails and receipts, or print the QR code.</p>
            <div>
              <CopyButton text={l.url} />
            </div>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Link href="/inbox" className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700">
          Go to the inbox
        </Link>
        {level2Done && (
          <Link href="/setup/deeper" className="rounded-md border border-zinc-300 bg-white px-4 py-2 font-medium text-zinc-900 hover:bg-zinc-100">
            Go deeper: database, fixes, logs
          </Link>
        )}
      </div>
      {!level2Done && (
        <div className="flex flex-col gap-2 rounded-lg border border-zinc-200 bg-white p-4">
          <p className="font-medium">{shop ? "Do you also have your own app?" : "Want answers about orders and accounts too?"}</p>
          <p className="text-sm text-zinc-600">{shop && "Your shop doesn't need this. "}Connect your app and {PRODUCT.name} can look up a customer&apos;s order or payment, read-only, and find bugs in your code.</p>
          <div>
            <Button variant="secondary" onClick={onConnectApp}>
              Connect your app
            </Button>
          </div>
        </div>
      )}
    </section>
    {shop && <ShopDone shop={shop} inbox={false} />}
    </>
  );
}
