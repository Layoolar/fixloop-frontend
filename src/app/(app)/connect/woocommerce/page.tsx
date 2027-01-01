"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api, can, errorMessage, type Shop } from "@/lib/api";
import { PRODUCT } from "@/lib/product";
import { useApi } from "@/lib/use-api";
import { useMe } from "@/components/AppShell";
import { Button, Card, ErrorText, Spinner } from "@/components/ui";

export default function ConnectShopPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <ConnectShop />
    </Suspense>
  );
}

const hostOf = (url: string) => {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
};

/** The WordPress plugin sends the shop owner here to approve the connection. The API checks every address again. */
function ConnectShop() {
  const me = useMe();
  const q = useSearchParams();
  const current = useApi<{ shop: Shop | null }>("/shops");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const get = (k: string) => q.get(k) ?? "";
  const host = hostOf(get("site"));
  const complete = host && get("rest") && get("return") && get("state") && get("challenge");

  async function approve() {
    setBusy(true);
    setError("");
    try {
      const out = await api<{ redirectUrl: string }>("/shops/connect", {
        method: "POST",
        body: { siteUrl: get("site"), restUrl: get("rest"), returnUrl: get("return"), state: get("state"), challenge: get("challenge") },
      });
      window.location.assign(out.redirectUrl);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  if (!complete) {
    return (
      <div className="mx-auto max-w-md pt-8">
        <Card title="Connect your shop">
          <p className="text-sm text-zinc-600">
            Start from your shop: in WordPress, open <b>{PRODUCT.name}</b> in the menu and click <b>Connect to {PRODUCT.name}</b>.
          </p>
        </Card>
      </div>
    );
  }

  const other = current.data?.shop && hostOf(current.data.shop.siteUrl) !== host ? hostOf(current.data.shop.siteUrl) : "";
  const allowed = can(me, "integrations");
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 pt-8">
      <Card title={`Connect ${host}?`}>
        <div className="flex flex-col gap-3 text-sm">
          <p className="text-zinc-600">
            This connects <b className="break-all text-zinc-900">{host}</b> to your workspace <b className="text-zinc-900">{me?.workspace.name}</b>. Only approve if this is your shop.
          </p>
          <ul className="list-disc pl-5 text-zinc-700">
            <li>{PRODUCT.name} can look up an order only when the customer gives details that match it.</li>
            <li>It reads your products and the pages you choose, so answers use them.</li>
            <li>A chat box appears on your shop. You can change its look or turn it off.</li>
            <li>It can&apos;t change anything in your shop.</li>
            <li>You approve every reply before it is sent.</li>
          </ul>
          {other && <p className="rounded-md bg-amber-50 px-3 py-2 text-amber-800">This replaces {other}, the shop connected now.</p>}
          {!allowed && <ErrorText>Ask an owner or admin of this workspace to connect the shop.</ErrorText>}
          <ErrorText>{error}</ErrorText>
          <div className="flex items-center gap-3">
            <Button onClick={approve} disabled={busy || !allowed}>
              {busy ? "Connecting…" : "Connect this shop"}
            </Button>
            <Link className="text-zinc-500 hover:text-zinc-900" href="/overview">
              Cancel
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
