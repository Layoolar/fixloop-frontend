"use client";

import Link from "next/link";
import { useState } from "react";
import type { IssueListItem, Metrics, Overview } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { useMe } from "@/components/AppShell";
import { Avatar, Badge, ButtonLink, Card, ErrorText, PageHeader, Spinner, Stat, timeAgo } from "@/components/ui";
import { IconArrowRight, IconCheck, IconRocket } from "@/components/icons";

export default function OverviewPage() {
  const me = useMe();
  const { data, error } = useApi<Overview>("/workspace/overview", 15000);
  if (!data) return error ? <ErrorText>{error}</ErrorText> : <Spinner />;

  const o = data.issues;
  const needsYou = (o.open ?? 0) + (o.awaiting_approval ?? 0);
  const working = (o.investigating ?? 0) + (o.fix_in_progress ?? 0);

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        title={me ? `${me.workspace.name}` : "Overview"}
        description={needsYou > 0 ? `${needsYou} ${needsYou === 1 ? "conversation needs" : "conversations need"} you. Everything else is handled or in progress.` : "Nothing is waiting for you right now."}
        actions={
          <ButtonLink href="/inbox" variant={needsYou > 0 ? "primary" : "secondary"}>
            Open inbox <IconArrowRight width={16} height={16} />
          </ButtonLink>
        }
      />
      <ErrorText>{error}</ErrorText>

      {!data.setupComplete && (
        <Link href="/setup" className="group flex flex-wrap items-center gap-4 rounded-xl bg-ink p-5 text-white shadow-lift sm:p-6">
          <span className="grid size-11 place-items-center rounded-full bg-white/10 text-[#ffb59c]">
            <IconRocket width={22} height={22} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-semibold">Finish setup to start answering customers</span>
            <span className="mt-0.5 block text-sm text-zinc-300">Connect WhatsApp, Telegram, Slack or your helpdesk, then add your website. About 5 minutes.</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-ink group-hover:bg-zinc-100">
            Continue setup <IconArrowRight width={16} height={16} />
          </span>
        </Link>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <WaitingForYou count={needsYou} />
        <div className="grid grid-cols-2 gap-3 self-start">
          <Stat label="Needs you" value={needsYou} hint="new, or an answer to check" href="/inbox?view=needs_you" tone={needsYou > 0 ? "wait" : undefined} />
          <Stat label="In progress" value={working} hint="being looked into or fixed" href="/inbox?view=working" />
          <Stat label="Fixes to review" value={data.prsOpen} hint="pull requests waiting" href="/jobs" />
          <Stat label="Failed jobs" value={data.jobs.failedLast7Days} hint="last 7 days, each says why" href="/jobs" tone={data.jobs.failedLast7Days > 0 ? "bad" : undefined} />
        </div>
      </div>

      <Results />

      <Card title="Recent activity" description="What happened in this workspace, newest first.">
        {data.activity.length === 0 ? (
          <p className="text-sm text-zinc-500">Nothing yet. Customer messages and replies show up here.</p>
        ) : (
          <ol className="relative flex flex-col gap-3.5 border-l border-line pl-5">
            {data.activity.map((e, i) => (
              <li key={i} className="relative flex flex-wrap justify-between gap-x-4 gap-y-0.5 text-sm">
                <span aria-hidden="true" className="absolute top-1.5 -left-[24.5px] size-2 rounded-full bg-zinc-300 ring-4 ring-white" />
                <span className="text-zinc-800 first-letter:uppercase">{e.action.replace(/\./g, " ").replace(/_/g, " ")}</span>
                <span className="text-xs text-zinc-500">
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

function WaitingForYou({ count }: { count: number }) {
  const { data } = useApi<{ issues: IssueListItem[] }>("/issues?status=open,awaiting_approval", 15000);
  const issues = data?.issues.slice(0, 5) ?? null;
  return (
    <Card
      title="Waiting for you"
      description="Check the suggested answer, edit if needed, send."
      flush
      actions={
        count > 5 ? (
          <Link href="/inbox?view=needs_you" className="text-sm font-medium text-brand hover:underline">
            See all {count}
          </Link>
        ) : undefined
      }
    >
      {issues === null ? (
        <div className="p-5">
          <Spinner />
        </div>
      ) : issues.length === 0 ? (
        <div className="flex items-center gap-3 p-5 text-sm text-zinc-600">
          <span className="grid size-9 place-items-center rounded-full bg-emerald-50 text-emerald-700">
            <IconCheck width={18} height={18} />
          </span>
          You&apos;re all caught up.
        </div>
      ) : (
        <ul>
          {issues.map((i) => {
            const name = i.chatType === "group" ? (i.chatTitle ?? "Group chat") : (i.endUserName ?? "Unknown customer");
            return (
              <li key={i.id} className="border-b border-line last:border-b-0">
                <Link href={`/issues/${i.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-zinc-50">
                  <Avatar name={name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{name}</span>
                    <span className="block truncate text-sm text-zinc-600">{i.summary ?? i.lastMessage?.text ?? "New message"}</span>
                  </span>
                  {i.pendingDrafts > 0 ? <Badge value="draft" label="Answer ready" /> : <Badge value={i.status} />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function Results() {
  const [days, setDays] = useState(30);
  const { data } = useApi<{ metrics: Metrics; savedMinutes: Record<string, number> }>(`/metrics?days=${days}`, 60000);
  if (!data) return null;
  const m = data.metrics;
  const s = data.savedMinutes;
  const tiles: Array<[string, string, string]> = [
    ["First reply", m.firstReplyMinutes === null ? "–" : `${m.firstReplyMinutes} min`, "median time to the first reply"],
    ["Resolution", m.resolutionHours === null ? "–" : `${m.resolutionHours} h`, `median, ${m.resolved} resolved`],
    ["Answers sent as suggested", m.drafts.sent ? `${m.drafts.unchanged} of ${m.drafts.unchanged + m.drafts.edited}` : "–", `${m.drafts.edited} edited, ${m.drafts.manual} written by hand`],
    ["Fixes merged", String(m.pullRequests.merged), `${m.pullRequests.opened} opened, ${m.fixesLive} live`],
    ["Investigations", String(m.investigations), `${m.issues} new issues`],
    ["Time saved", m.hoursSaved === null ? "–" : `~${m.hoursSaved} h`, "estimate, see note below"],
  ];
  return (
    <Card
      title="Results"
      description="How support is going."
      actions={
        <>
          <label htmlFor="results-days" className="sr-only">
            Period
          </label>
          <select
            id="results-days"
            className="min-h-9 rounded-lg border border-line bg-white px-2.5 text-sm shadow-card"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </>
      }
    >
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">
        {tiles.map(([label, value, hint]) => (
          <div key={label} className="border-l-2 border-line pl-4">
            <dt className="text-sm text-zinc-600">{label}</dt>
            <dd className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">{value}</dd>
            <dd className="mt-0.5 text-xs text-zinc-500">{hint}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 border-t border-line pt-4 text-xs text-zinc-500">
        Time saved counts {s.investigation} min per investigation, {s.draftUnchanged} min per answer sent as suggested, {s.draftEdited} min per edited answer and {s.prMerged} min per
        merged fix.
      </p>
    </Card>
  );
}
