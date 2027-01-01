"use client";

import { use } from "react";
import { useApi } from "@/lib/use-api";
import { PRODUCT } from "@/lib/product";
import { ErrorText, Spinner } from "@/components/ui";

const TITLES: Record<string, string> = {
  telegram: "Where customers message",
  knowledge: "Product knowledge",
  try_it: "First test message",
  github: "GitHub connected",
  repositories: "App code",
  workflow: "Helper file",
  connection_test: "Everything checked",
};

interface Progress {
  company: string;
  live: boolean;
  complete: boolean;
  steps: Array<{ key: string; level: 1 | 2; state: "done" | "todo" | "action_needed"; detail: string }>;
}

/** Read-only setup progress behind a shared link; no sign-in. Refreshes every 15 seconds. */
export default function ProgressPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const q = useApi<Progress>(`/progress/${encodeURIComponent(token)}`, 15000);
  if (!q.data) return <main className="mx-auto max-w-xl p-6">{q.error ? <ErrorText>{q.error}</ErrorText> : <Spinner />}</main>;
  const p = q.data;
  const done = p.steps.filter((s) => s.state === "done").length;
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-5 p-6">
      <div>
        <p className="text-sm text-zinc-500">{PRODUCT.name} setup</p>
        <h1 className="text-2xl font-semibold">{p.company}</h1>
        <p className="mt-1 text-zinc-600">
          {done} of {p.steps.length} done{p.complete ? ". Everything is set up." : p.live ? ". Live: customers can reach the team." : "."}
        </p>
      </div>
      {[1, 2].filter((level) => p.steps.some((s) => s.level === level)).map((level) => (
        <section key={level} className="flex flex-col gap-2">
          <h2 className="text-xs font-medium uppercase tracking-wide text-zinc-400">{level === 1 ? "Start answering" : "Connect the app"}</h2>
          <ul className="flex flex-col gap-2">
            {p.steps
              .filter((s) => s.level === level)
              .map((s) => (
                <li key={s.key} className={`rounded-lg border p-3 ${s.state === "done" ? "border-emerald-200 bg-emerald-50" : s.state === "action_needed" ? "border-amber-200 bg-amber-50" : "border-zinc-200 bg-white"}`}>
                  <p className="font-medium">
                    {s.state === "done" ? "✓ " : s.state === "action_needed" ? "! " : "○ "}
                    {TITLES[s.key] ?? s.key}
                  </p>
                  <p className="text-sm text-zinc-600">{s.detail}</p>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <p className="text-xs text-zinc-400">This page updates by itself. It shows progress only.</p>
    </main>
  );
}
