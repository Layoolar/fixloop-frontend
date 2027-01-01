"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { IssueListItem, Overview } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { Avatar, Badge, ButtonLink, Empty, ErrorText, PageHeader, Segmented, Spinner, timeAgo } from "@/components/ui";
import { DemoButton } from "@/components/polish";
import { IconInbox } from "@/components/icons";

const FILTERS = [
  { key: "needs_you", label: "Needs you", statuses: "open,awaiting_approval" },
  { key: "working", label: "In progress", statuses: "investigating,fix_in_progress" },
  { key: "done", label: "Replied", statuses: "replied,pr_opened" },
  { key: "closed", label: "Closed", statuses: "resolved,closed" },
  { key: "all", label: "All", statuses: "" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

export default function InboxPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <Inbox />
    </Suspense>
  );
}

function who(i: IssueListItem) {
  return i.chatType === "group" ? (i.chatTitle ?? "Group chat") : (i.endUserName ?? "Unknown customer");
}

function Inbox() {
  const view = useSearchParams().get("view");
  const [filter, setFilter] = useState<FilterKey>(FILTERS.find((f) => f.key === view)?.key ?? "needs_you");
  const statuses = FILTERS.find((f) => f.key === filter)!.statuses;
  const { data, error, reload } = useApi<{ issues: IssueListItem[] }>(`/issues${statuses ? `?status=${statuses}` : ""}`, 15000);
  const { data: overview, reload: reloadCounts } = useApi<Overview>("/workspace/overview", 15000);
  const issues = data?.issues ?? null;
  const needsYou = overview ? (overview.issues.open ?? 0) + (overview.issues.awaiting_approval ?? 0) : 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Inbox" description="Every customer conversation. Orange means a suggested answer is waiting for you to check and send." />

      <Segmented
        label="Filter conversations"
        value={filter}
        onChange={setFilter}
        options={FILTERS.map((f) => ({
          key: f.key,
          label:
            f.key === "needs_you" && needsYou > 0 ? (
              <>
                {f.label}
                <span className={`rounded-full px-1.5 text-xs leading-5 font-semibold ${filter === f.key ? "bg-accent text-white" : "bg-accent-soft text-[#b93a12]"}`}>{needsYou}</span>
              </>
            ) : (
              f.label
            ),
        }))}
      />

      <ErrorText>{error}</ErrorText>
      {issues === null ? (
        <Spinner />
      ) : issues.length === 0 ? (
        filter === "needs_you" ? (
          <Empty title="You're all caught up" icon={<IconInbox width={22} height={22} />}>
            <p>New customer messages land here with a suggested answer. Not connected yet? Finish setup, or try it with two sample conversations.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <DemoButton
                variant="primary"
                onDone={() => {
                  reload();
                  reloadCounts();
                }}
              />
              <ButtonLink href="/setup" variant="secondary">
                Finish setup
              </ButtonLink>
            </div>
          </Empty>
        ) : (
          <Empty title="Nothing in this view">Conversations move here as they progress.</Empty>
        )
      ) : (
        <ul className="overflow-hidden rounded-xl border border-line bg-white shadow-card">
          {issues.map((i) => {
            const waiting = i.pendingDrafts > 0 || i.status === "awaiting_approval";
            return (
              <li key={i.id} className="border-b border-line last:border-b-0">
                <Link href={`/issues/${i.id}`} className={`group relative flex items-start gap-3.5 px-4 py-4 transition-colors hover:bg-zinc-50 sm:px-5`}>
                  {waiting && <span aria-hidden="true" className="absolute inset-y-3 left-0 w-[3px] rounded-r bg-accent" />}
                  <Avatar name={who(i)} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate font-semibold text-ink">
                        {who(i)}
                        {i.clientName && <span className="font-normal text-zinc-500"> · {i.clientName}</span>}
                      </p>
                      <span className="shrink-0 text-xs text-zinc-500">{timeAgo(i.updatedAt)}</span>
                    </div>
                    <p className="mt-0.5 truncate text-[15px] text-zinc-800">{i.summary ?? (i.triageStatus === "pending" ? "Reading the message…" : "No summary yet")}</p>
                    {i.lastMessage && (
                      <p className="mt-0.5 truncate text-sm text-zinc-500">
                        {i.lastMessage.direction === "outbound" ? "You: " : i.chatType === "group" && i.lastMessage.senderName ? `${i.lastMessage.senderName}: ` : ""}
                        {i.lastMessage.text}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {i.pendingDrafts > 0 ? <Badge value="draft" label="Answer ready to send" /> : <Badge value={i.status} />}
                      {i.severity && <Badge value={i.severity} label={`${i.severity} priority`} dot={false} />}
                      {i.reporters > 1 && <Badge value="high" label={`${i.reporters} people reported this`} />}
                      {i.duplicateOfId && <Badge value="closed" label="Joined another issue" />}
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
