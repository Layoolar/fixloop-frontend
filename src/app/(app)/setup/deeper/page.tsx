"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type { ReposResponse } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { PRODUCT } from "@/lib/product";
import { DatabaseCard, FixesCard, LinksCard, LogsCard } from "@/components/deeper";
import { ErrorText, Spinner } from "@/components/ui";

// "Go deeper" (Easy-Setup-Plan §4.5): the extras after going live, one card each.

function Deeper() {
  const q = useSearchParams();
  const repos = useApi<ReposResponse>("/github/repositories");
  if (!repos.data) return repos.error ? <ErrorText>{repos.error}</ErrorText> : <Spinner />;
  const home = repos.data.repositories.find((r) => r.enabled && r.isInvestigationHome);
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <div className="flex flex-col gap-1">
        <Link href="/setup" className="text-sm text-zinc-500 hover:text-zinc-900">
          ← Setup
        </Link>
        <h1 className="text-[26px] leading-[1.15] font-semibold tracking-[-0.02em]">Go deeper</h1>
        <p className="text-zinc-600">Each of these makes {PRODUCT.name}&apos;s answers better. Do them in any order, whenever you like.</p>
      </div>
      {home ? (
        <>
          <DatabaseCard repo={home} supabaseSession={q.get("supabase")} />
          <FixesCard repo={home} />
          <LogsCard repo={home} />
        </>
      ) : (
        <p className="rounded-xl border border-line bg-white shadow-card p-4 text-sm text-zinc-700">
          First connect your app&apos;s code on the{" "}
          <Link href="/setup" className="font-medium underline">
            Setup page
          </Link>
          . Then your database, fixes and logs can be added here.
        </p>
      )}
      <LinksCard />
    </div>
  );
}

export default function DeeperPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <Deeper />
    </Suspense>
  );
}
