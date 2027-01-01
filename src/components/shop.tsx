"use client";

import { useState } from "react";
import { api, can, errorMessage, type Shop } from "@/lib/api";
import { PRODUCT } from "@/lib/product";
import { useApi } from "@/lib/use-api";
import { useMe } from "@/components/AppShell";
import { Badge, Button, ErrorText, Spinner } from "@/components/ui";

/** The connected WooCommerce shop: state, check and disconnect. */
export function ShopPanel() {
  const me = useMe();
  const editable = can(me, "integrations");
  const { data, error: loadError, reload } = useApi<{ shop: Shop | null }>("/shops");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!data) return loadError ? <ErrorText>{loadError}</ErrorText> : <Spinner />;
  const shop = data.shop;
  if (!shop) {
    return (
      <p className="text-sm text-zinc-600">
        Install the {PRODUCT.name} plugin in WordPress, open <b>{PRODUCT.name}</b> in its menu and click <b>Connect to {PRODUCT.name}</b>.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0">
          {shop.status === "error" ? <Badge value="failed" label="Can't reach it" /> : shop.verified ? <Badge value="present" label="Connected" /> : <Badge value="running" label="Checking…" />}{" "}
          <a className="underline" href={shop.siteUrl} target="_blank" rel="noreferrer">
            {shop.name ?? shop.siteUrl.replace("https://", "")}
          </a>
        </span>
        {editable && (
          <span className="flex shrink-0 gap-2">
            <Button variant="secondary" disabled={busy} onClick={() => run(() => api("/shops/check", { method: "POST" }))}>
              {busy ? "Checking…" : "Check now"}
            </Button>
            <Button variant="ghost" disabled={busy} onClick={() => window.confirm("Disconnect this shop? Order and product answers stop.") && run(() => api("/shops", { method: "DELETE" }))}>
              Disconnect
            </Button>
          </span>
        )}
      </div>
      {shop.status === "error" && <ErrorText>{shop.lastError ?? "We couldn't reach your shop."}</ErrorText>}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
