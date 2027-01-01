"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/api";
import { PRODUCT } from "@/lib/product";
import { Button, ErrorText, inputClass } from "@/components/ui";

// Setup polish (Checklist phase 27): demo data, the setup helper chat, step videos and the
// "book a call" button.

/** "See it with demo data": two sample conversations with suggested answers in the inbox. */
export function DemoButton({ variant = "secondary", onDone }: { variant?: "primary" | "secondary"; onDone?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function go() {
    setBusy(true);
    setError("");
    try {
      await api("/workspace/demo", { method: "POST", body: {} });
      setDone(true);
      onDone?.();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  if (done)
    return (
      <p role="status" className="text-sm text-emerald-800">
        ✓ Demo conversations added.{" "}
        {onDone ? (
          "Open one to see the suggested answer."
        ) : (
          <>
            <Link href="/inbox?view=needs_you" className="font-medium underline">
              Open the inbox
            </Link>{" "}
            to see suggested answers.
          </>
        )}{" "}
        Approving a demo answer sends nothing.
      </p>
    );
  return (
    <div className="flex flex-col gap-1">
      <div>
        <Button variant={variant} disabled={busy} onClick={go}>
          {busy ? "Adding…" : "See it with demo data"}
        </Button>
      </div>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

export function RemoveDemo({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [removed, setRemoved] = useState<number | null>(null);
  if (removed !== null) return <span className="text-sm text-emerald-800">✓ {removed ? "Demo data removed" : "No demo data to remove"}</span>;
  return (
    <Button
      variant="ghost"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          const out = await api<{ removed: number }>("/workspace/demo", { method: "DELETE" });
          setRemoved(out.removed);
          onDone();
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? "Removing…" : "Remove demo data"}
    </Button>
  );
}

type Turn = { role: "user" | "assistant"; text: string };

/** Ask the setup helper: answers from the setup guide and this workspace's progress. */
export function SetupHelper() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function ask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const question = String(new FormData(form).get("q") ?? "").trim();
    if (!question) return;
    setBusy(true);
    setError("");
    const history = turns.slice(-6);
    setTurns((t) => [...t, { role: "user", text: question }]);
    form.reset();
    try {
      const { answer } = await api<{ answer: string }>("/workspace/setup/helper", { method: "POST", body: { question, history } });
      setTurns((t) => [...t, { role: "assistant", text: answer }]);
    } catch (err) {
      setTurns((t) => t.slice(0, -1));
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!open)
    return (
      <div>
        <Button variant="ghost" onClick={() => setOpen(true)}>
          Stuck? Ask the setup helper
        </Button>
      </div>
    );
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-line bg-white shadow-card p-4" aria-label="Setup helper">
      <div className="flex items-center justify-between">
        <p className="font-medium">Setup helper</p>
        <Button variant="ghost" onClick={() => setOpen(false)}>
          Close
        </Button>
      </div>
      <p className="text-xs text-zinc-500">It knows the setup steps and where you are. Never paste keys or passwords here.</p>
      <div className="flex max-h-72 flex-col gap-2 overflow-auto" aria-live="polite">
        {turns.map((t, i) => (
          <p key={i} className={`whitespace-pre-wrap rounded-md px-3 py-2 text-sm ${t.role === "user" ? "self-end bg-brand text-white" : "self-start bg-zinc-100 text-zinc-800"}`}>
            {t.text}
          </p>
        ))}
        {busy && <p className="self-start text-sm text-zinc-500">Thinking…</p>}
      </div>
      <form onSubmit={ask} className="flex gap-2">
        <label htmlFor="helper-q" className="sr-only">
          Your question
        </label>
        <input id="helper-q" name="q" className={`${inputClass} flex-1`} placeholder="e.g. Where do I find my database address?" maxLength={1000} autoComplete="off" />
        <Button type="submit" disabled={busy}>
          Ask
        </Button>
      </form>
      <ErrorText>{error}</ErrorText>
    </section>
  );
}

// 30-second captioned videos per step. The founder records them; set NEXT_PUBLIC_SETUP_VIDEOS to
// JSON like {"telegram":"https://www.youtube.com/embed/…","github":"https://www.loom.com/embed/…"}.
function videos(): Record<string, string> {
  try {
    const v = JSON.parse(process.env.NEXT_PUBLIC_SETUP_VIDEOS ?? "{}") as Record<string, unknown>;
    return Object.fromEntries(Object.entries(v).filter((e): e is [string, string] => typeof e[1] === "string" && e[1].startsWith("https://")));
  } catch {
    return {};
  }
}
const VIDEOS = videos();

export function StepVideo({ step, title }: { step: string; title: string }) {
  const [show, setShow] = useState(false);
  const url = VIDEOS[step];
  if (!url) return null;
  return show ? (
    <div className="aspect-video w-full max-w-xl overflow-hidden rounded-lg border border-line">
      <iframe src={url} title={`Video: ${title}`} className="h-full w-full" allow="fullscreen; picture-in-picture" loading="lazy" />
    </div>
  ) : (
    <div>
      <Button variant="ghost" onClick={() => setShow(true)}>
        ▶ Watch how (30 seconds)
      </Button>
    </div>
  );
}

/** "Book a 15-minute setup call" for the first customers (NEXT_PUBLIC_BOOKING_URL). */
export function BookCall() {
  const url = process.env.NEXT_PUBLIC_BOOKING_URL;
  if (!url?.startsWith("https://")) return null;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="text-sm font-medium text-zinc-700 underline hover:text-zinc-900">
      Book a 15-minute setup call with the {PRODUCT.name} team ↗
    </a>
  );
}
