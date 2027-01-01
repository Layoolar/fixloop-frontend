"use client";

import Link from "next/link";
import { can, type Shop } from "@/lib/api";
import { PLUGIN } from "@/lib/plugin";
import { PRODUCT } from "@/lib/product";
import { useApi } from "@/lib/use-api";
import { useMe } from "@/components/AppShell";
import { PluginSteps } from "@/components/plugin-steps";
import { ShopDone } from "@/components/shop";
import { ErrorText, Spinner } from "@/components/ui";

// "I use WooCommerce" (WooCommerce-Plan §6): install steps, then the done screen once the shop connects.
// The page checks by itself, so the owner can leave it open while working in WordPress.
export default function ShopSetupPage() {
  const me = useMe();
  const { data, error } = useApi<{ shop: Shop | null }>("/shops", 5000);
  if (!data) return error ? <ErrorText>{error}</ErrorText> : <Spinner />;
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <div>
        <Link href="/setup" className="text-sm text-zinc-600 underline">
          ← Setup
        </Link>
      </div>
      <h1 className="text-xl font-semibold">{data.shop ? "Your shop is connected" : "Connect your WooCommerce shop"}</h1>
      <ErrorText>{error}</ErrorText>
      {data.shop ? (
        <ShopDone shop={data.shop} />
      ) : (
        <section className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-6">
          <p className="text-zinc-700">
            {PRODUCT.name} then answers from your own orders, products and pages, and adds a chat box to your shop. You don&apos;t need a developer, GitHub or an AI key.
          </p>
          <PluginSteps className="ml-5 flex list-decimal flex-col gap-2 text-zinc-700" />
          {!can(me, "integrations") && <p className="text-sm text-amber-800">Only an owner or admin of this workspace can do the last step.</p>}
          <p className="flex items-center gap-2 text-sm text-zinc-600">
            <span className="inline-block h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-amber-400" /> Waiting for your shop. This page updates by itself.
          </p>
          <p className="text-sm text-zinc-500">
            Your shop needs {PLUGIN.needs}{" "}
            <Link href="/docs/woocommerce" className="underline">
              Full guide
            </Link>
          </p>
        </section>
      )}
    </div>
  );
}
