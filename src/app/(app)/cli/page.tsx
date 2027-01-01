"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useMe } from "@/components/AppShell";
import { Button, Card, ErrorText, Spinner, inputClass } from "@/components/ui";

export default function CliApprovePage() {
  return (
    <Suspense fallback={<Spinner />}>
      <CliApprove />
    </Suspense>
  );
}

/** Approves a setup-CLI sign-in. The person checks the code matches the one in their terminal. */
function CliApprove() {
  const me = useMe();
  const [code, setCode] = useState(useSearchParams().get("code") ?? "");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  async function approve() {
    setState("busy");
    setError("");
    try {
      await api("/cli/device/approve", { method: "POST", body: { userCode: code.trim() } });
      setState("done");
    } catch (err) {
      setError(errorMessage(err));
      setState("idle");
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 pt-8">
      <Card title="Sign in the Chattaloop CLI">
        {state === "done" ? (
          <p className="text-sm text-emerald-800">Done. Go back to your terminal; it continues by itself. You can close this tab.</p>
        ) : (
          <div className="flex flex-col gap-3 text-sm">
            <p className="text-zinc-600">
              A terminal asked to sign in to <span className="font-medium text-zinc-900">{me?.workspace.name ?? "your workspace"}</span>. Only approve if this code matches the one your terminal shows.
            </p>
            <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={20} className={`${inputClass} text-center font-mono text-lg tracking-widest`} placeholder="XXXX-XXXX" />
            <ErrorText>{error}</ErrorText>
            <Button onClick={approve} disabled={state === "busy" || code.trim().length < 8}>
              {state === "busy" ? "Approving…" : "Approve"}
            </Button>
            <p className="text-xs text-zinc-500">The CLI gets access to this workspace for 30 days. It never sees your password.</p>
          </div>
        )}
      </Card>
    </div>
  );
}
