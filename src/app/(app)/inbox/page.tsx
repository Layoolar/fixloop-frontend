"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { IssueListItem } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { Badge, Empty, ErrorText, Spinner, timeAgo } from "@/components/ui";
import { DemoButton } from "@/components/polish";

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

function Inbox() {
  const view = useSearchParams().get("view");
  const [filter, setFilter] = useState<FilterKey>(FILTERS.find((f) => f.key === view)?.key ?? "needs_you");
  const statuses = FILTERS.find((f) => f.key === filter)!.statuses;
  const { data, error } = useApi<{ issues: IssueListItem[] }>(`/issues${statuses ? `?status=${statuses}` : ""}`, 15000);
  const issues = data?.issues ?? null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Inbox</h1>
        <div className="flex gap-1 rounded-md bg-zinc-100 p-1 text-sm">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded px-3 py-1 ${filter === f.key ? "bg-white font-medium shadow-sm" : "text-zinc-600 hover:text-zinc-900"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <ErrorText>{error}</ErrorText>
      {issues === null ? (
        <Spinner />
      ) : issues.length === 0 ? (
        <Empty title="Nothing here">
          {filter === "needs_you" ? (
            <>
              New customer messages show up here. Not connected yet? <Link href="/setup" className="underline">Finish setup</Link>.
              <span className="mt-3 flex justify-center">
                <DemoButton />
              </span>
            </>
          ) : (
            "No issues in this view."
          )}
        </Empty>
      ) : (
        <ul className="divide-y divide-zinc-100 overflow-hidden rounded-lg border border-zinc-200 bg-white">
          {issues.map((i) => (
            <li key={i.id}>
              <Link href={`/issues/${i.id}`} className="flex items-start gap-4 px-4 py-3 hover:bg-zinc-50">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{i.chatType === "group" ? (i.chatTitle ?? "Group chat") : (i.endUserName ?? "Unknown user")}</span>
                    {i.clientName && <Badge value="unknown" label={i.clientName} />}
                    <Badge value={i.status} />
                    {i.severity && <Badge value={i.severity} />}
                    {i.pendingDrafts > 0 && <Badge value="draft" label="draft ready" />}
                    {i.reporters > 1 && <Badge value="high" label={`${i.reporters} reporters`} />}
                    {i.duplicateOfId && <Badge value="closed" label="joined another issue" />}
                  </div>
                  <p className="mt-0.5 truncate text-sm text-zinc-700">{i.summary ?? (i.triageStatus === "pending" ? "Triaging…" : "No summary")}</p>
                  {i.lastMessage && (
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {i.lastMessage.direction === "outbound" ? "You: " : i.chatType === "group" && i.lastMessage.senderName ? `${i.lastMessage.senderName}: ` : ""}
                      {i.lastMessage.text}
                    </p>
                  )}
                </div>
                <span className="shrink-0 text-xs text-zinc-400">{timeAgo(i.updatedAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
