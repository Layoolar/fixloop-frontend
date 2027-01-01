"use client";

import { useState } from "react";
import { useApi } from "@/lib/use-api";
import { Card, ErrorText, Spinner } from "@/components/ui";

// Internal: the setup funnel (staff only; the API refuses everyone else). Aggregates, no people.

interface Funnel {
  days: number;
  signups: number;
  firstDraft: { reached: number; rate: number | null; medianMinutes: number | null };
  level2: { finished: number; medianMinutes: number | null };
  steps: Array<{ step: string; started: number; finished: number; failed: number; finishRate: number | null; medianMinutes: number | null }>;
  targets: { firstDraftRate: number; firstDraftMedianMinutes: number; level2MedianMinutes: number };
}

const pct = (n: number | null) => (n === null ? "–" : `${Math.round(n * 100)}%`);
const min = (n: number | null) => (n === null ? "–" : `${n} min`);

function Stat({ label, value, target, good }: { label: string; value: string; target: string; good: boolean | null }) {
  return (
    <div className="flex flex-col rounded-md border border-line p-3">
      <span className="text-xs text-zinc-500">{label}</span>
      <span className={`text-2xl font-semibold ${good === null ? "" : good ? "text-emerald-700" : "text-amber-700"}`}>{value}</span>
      <span className="text-xs text-zinc-500">Target {target}</span>
    </div>
  );
}

export default function FunnelPage() {
  const [days, setDays] = useState(30);
  const q = useApi<Funnel>(`/internal/funnel?days=${days}`);
  if (!q.data) return q.error ? <ErrorText>{q.error}</ErrorText> : <Spinner />;
  const f = q.data;
  const maxStarted = Math.max(1, ...f.steps.map((s) => s.started));
  return (
    <div className="flex max-w-4xl flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-[26px] leading-[1.15] font-semibold tracking-[-0.02em]">Setup funnel</h1>
        <label className="flex items-center gap-2 text-sm">
          Sign-ups in the last
          <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="rounded-md border border-zinc-300 px-2 py-1">
            {[7, 30, 90].map((d) => (
              <option key={d} value={d}>
                {d} days
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Sign-ups" value={String(f.signups)} target="–" good={null} />
        <Stat label="Reached a first draft" value={pct(f.firstDraft.rate)} target={pct(f.targets.firstDraftRate)} good={f.firstDraft.rate === null ? null : f.firstDraft.rate >= f.targets.firstDraftRate} />
        <Stat label="Median time to first draft" value={min(f.firstDraft.medianMinutes)} target={`< ${f.targets.firstDraftMedianMinutes} min`} good={f.firstDraft.medianMinutes === null ? null : f.firstDraft.medianMinutes < f.targets.firstDraftMedianMinutes} />
        <Stat label="Median Level 2 time" value={min(f.level2.medianMinutes)} target={`< ${f.targets.level2MedianMinutes} min`} good={f.level2.medianMinutes === null ? null : f.level2.medianMinutes < f.targets.level2MedianMinutes} />
      </div>
      <Card title="Per step">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-zinc-500">
            <tr>
              <th className="py-1">Step</th>
              <th>Started</th>
              <th>Finished</th>
              <th>Failed once</th>
              <th>Finish rate</th>
              <th>Median time</th>
            </tr>
          </thead>
          <tbody>
            {f.steps.map((s) => (
              <tr key={s.step} className="border-t border-line">
                <td className="py-2">
                  <span className="block">{s.step.replace(/_/g, " ")}</span>
                  <span className="mt-1 block h-1.5 rounded-full bg-brand" style={{ width: `${(s.started / maxStarted) * 100}%` }} aria-hidden />
                </td>
                <td>{s.started}</td>
                <td>{s.finished}</td>
                <td>{s.failed}</td>
                <td>{pct(s.finishRate)}</td>
                <td>{min(s.medianMinutes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
