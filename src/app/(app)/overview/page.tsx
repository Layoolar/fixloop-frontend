"use client";

import Link from "next/link";
import { useState } from "react";
import type { Metrics, Overview } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { Card, Empty, ErrorText, Spinner, timeAgo } from "@/components/ui";

const TILES: Array<{ label: string; href: string; value: (o: Overview) => number; hint: string }> = [
  { label: "Open", href: "/inbox?view=needs_you", value: (o) => o.issues.open ?? 0, hint: "new or reopened issues" },
  { label: "Investigating", href: "/inbox?view=working", value: (o) => o.issues.investigating ?? 0, hint: "jobs reading code and data" },
  { label: "Awaiting approval", href: "/inbox?view=needs_you", value: (o) => o.issues.awaiting_approval ?? 0, hint: "draft replies to check and send" },
  { label: "Fixes running", href: "/inbox?view=working", value: (o) => o.issues.fix_in_progress ?? 0, hint: "code fixes in progress" },
  { label: "PRs open", href: "/jobs", value: (o) => o.prsOpen, hint: "fix pull requests waiting for review" },
  { label: "Failed jobs (7 days)", href: "/jobs", value: (o) => o.jobs.failedLast7Days, hint: "each one says how to fix it" },
];

export default function OverviewPage() {
  const { data, error } = useApi<Overview>("/workspace/overview", 15000);
  if (!data) return error ? <ErrorText>{error}</ErrorText> : <Spinner />;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Overview</h1>
      <ErrorText>{error}</ErrorText>
      {!data.setupComplete && (
        <Link href="/setup" className="rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-900 hover:bg-amber-100">
          Setup isn&apos;t finished yet. Finish it to start answering issues →
        </Link>
      )}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {TILES.map((t) => (
          <Link key={t.label} href={t.href} className="rounded-lg border border-zinc-200 bg-white p-4 hover:border-zinc-400">
            <p className="text-2xl font-semibold">{t.value(data)}</p>
            <p className="text-sm font-medium text-zinc-800">{t.label}</p>
            <p className="text-xs text-zinc-500">{t.hint}</p>
          </Link>
        ))}
      </div>
      <Dashboard />
      <Card title="Recent activity">
        {data.activity.length === 0 ? (
          <Empty title="Nothing yet">Messages to your Telegram bot will show up here.</Empty>
        ) : (
          <ol className="flex flex-col gap-1.5 text-sm">
            {data.activity.map((e, i) => (
              <li key={i} className="flex justify-between gap-2">
                <span className="text-zinc-700">{e.action.replace(/\./g, " ").replace(/_/g, " ")}</span>
                <span className="shrink-0 text-xs text-zinc-400">
                  {e.actorType} · {timeAgo(e.createdAt)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}

function Dashboard() {
  const [days, setDays] = useState(30);
  const { data } = useApi<{ metrics: Metrics; savedMinutes: Record<string, number> }>(`/metrics?days=${days}`, 60000);
  if (!data) return null;
  const m = data.metrics;
  const s = data.savedMinutes;
  const tiles: Array<[string, string, string]> = [
    ["First reply", m.firstReplyMinutes === null ? "–" : `${m.firstReplyMinutes} min`, "median, from the first message to the first reply sent"],
    ["Resolution", m.resolutionHours === null ? "–" : `${m.resolutionHours} h`, `median, ${m.resolved} resolved`],
    ["Drafts sent unchanged", m.drafts.sent ? `${m.drafts.unchanged} of ${m.drafts.unchanged + m.drafts.edited}` : "–", `${m.drafts.edited} edited first, ${m.drafts.manual} written by hand`],
    ["Fixes", `${m.pullRequests.merged} merged`, `${m.pullRequests.opened} PRs opened, ${m.fixesLive} live`],
    ["Investigations", String(m.investigations), `${m.issues} new issues`],
    ["Time saved", m.hoursSaved === null ? "–" : `~${m.hoursSaved} h`, "estimate, see below"],
  ];
  return (
    <Card
      title="Results"
      actions={
        <select className="rounded border border-zinc-300 bg-white px-1 py-0.5 text-xs" value={days} onChange={(e) => setDays(Number(e.target.value))}>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      }
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {tiles.map(([label, value, hint]) => (
          <div key={label} className="rounded-md border border-zinc-100 p-3">
            <p className="text-xl font-semibold">{value}</p>
            <p className="text-sm font-medium text-zinc-800">{label}</p>
            <p className="text-xs text-zinc-500">{hint}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-zinc-500">
        Time saved counts {s.investigation} min per investigation, {s.draftUnchanged} min per draft sent unchanged, {s.draftEdited} min per edited draft and {s.prMerged} min per
        merged fix.
      </p>
    </Card>
  );
}
