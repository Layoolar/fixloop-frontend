"use client";

import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { CopyButton } from "@/components/CopyButton";
import { ErrorText } from "@/components/ui";

/** The owner's shareable, read-only progress link (e.g. to watch the developer finish). */
export function ProgressLink() {
  const state = useApi<{ active: boolean; createdAt: string | null }>("/workspace/progress-link");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      state.reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const link = "text-sm text-zinc-600 underline disabled:opacity-50";
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      {url ? (
        <>
          <span className="text-zinc-600">Progress link (read-only):</span>
          <span className="max-w-xs truncate text-zinc-500">{url}</span>
          <CopyButton text={url} />
        </>
      ) : (
        <button type="button" className={link} disabled={busy} onClick={() => run(async () => setUrl((await api<{ url: string }>("/workspace/progress-link", { method: "POST", body: {} })).url))}>
          {state.data?.active ? "Make a new progress link" : "Share a read-only progress link"}
        </button>
      )}
      {(state.data?.active || url) && (
        <button
          type="button"
          className={link}
          disabled={busy}
          onClick={() =>
            run(async () => {
              await api("/workspace/progress-link", { method: "DELETE" });
              setUrl("");
            })
          }
        >
          Turn off
        </button>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
