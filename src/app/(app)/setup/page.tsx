"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback } from "react";
import type { Integrations, ReposResponse, SetupStatus, SetupStep } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { CopyButton } from "@/components/CopyButton";
import { GitHubPanel, RepoRow, TelegramPanel, WorkflowInstructions } from "@/components/integrations";
import { Badge, Card, ErrorText, Spinner } from "@/components/ui";

const GITHUB_MESSAGES: Record<string, string> = {
  connected: "GitHub connected.",
  requested: "Installation requested. An organization admin must approve it on GitHub.",
  installation_not_yours: "That installation isn't accessible to your GitHub account.",
  linked_elsewhere: "That installation is already linked to another workspace.",
  state_invalid: "The install link expired. Start again.",
};

const STEP_TITLES: Record<SetupStep["key"], string> = {
  telegram: "Connect Telegram",
  github: "Connect GitHub",
  repositories: "Choose repositories",
  workflow: "Add the workflow and secrets",
  connection_test: "Run a connection test",
};

/** Result banner after the GitHub install redirect (?github=connected|requested|error&reason=). */
function GitHubNotice() {
  const q = useSearchParams();
  const gh = q.get("github");
  if (!gh) return null;
  const text = GITHUB_MESSAGES[gh === "error" ? (q.get("reason") ?? "") : gh] ?? (gh === "error" ? "GitHub connection failed. Try again." : "");
  if (!text) return null;
  return <p className={`rounded-md px-3 py-2 text-sm ${gh === "error" ? "bg-red-50 text-red-700" : "bg-blue-50 text-blue-800"}`}>{text}</p>;
}

export default function SetupPage() {
  // Progress comes from the server (what is really connected), so it survives reloads and devices.
  const status = useApi<SetupStatus>("/workspace/setup", 10000);
  const integ = useApi<Integrations>("/integrations");
  const repoQuery = useApi<ReposResponse>("/github/repositories");
  const { reload: r1 } = status;
  const { reload: r2 } = integ;
  const { reload: r3 } = repoQuery;
  const reload = useCallback(() => {
    r1();
    r2();
    r3();
  }, [r1, r2, r3]);

  const error = status.error || integ.error || repoQuery.error;
  if (!status.data || !integ.data || !repoQuery.data) return error ? <ErrorText>{error}</ErrorText> : <Spinner />;
  const steps = status.data.steps;
  const step = (k: SetupStep["key"]) => steps.find((s) => s.key === k)!;
  const repos = repoQuery.data.repositories;

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Setup</h1>
        {status.data.complete && (
          <Link href="/inbox" className="text-sm font-medium text-emerald-700 hover:underline">
            All set. Go to the inbox →
          </Link>
        )}
      </div>
      <Suspense fallback={null}>
        <GitHubNotice />
      </Suspense>
      <ErrorText>{error}</ErrorText>

      <Card title="Progress">
        <ol className="flex flex-col gap-3">
          {steps.map((s, i) => (
            <li key={s.key} className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm">
                <span className="w-5 text-center">{s.state === "done" ? "✅" : s.state === "action_needed" ? "⚠️" : `${i + 1}.`}</span>
                <span className="font-medium">{STEP_TITLES[s.key]}</span>
                <span className="text-zinc-500">· {s.detail}</span>
              </div>
              {s.state !== "done" && s.fix && (
                <p className={`ml-7 text-sm ${s.state === "action_needed" ? "text-amber-800" : "text-zinc-600"}`}>
                  {s.fix} {s.copy && <CopyButton text={s.copy} />}
                </p>
              )}
            </li>
          ))}
        </ol>
      </Card>

      <Card title={`1. ${STEP_TITLES.telegram}`} actions={<StepBadge step={step("telegram")} />}>
        <TelegramPanel integrations={integ.data} onChange={reload} />
      </Card>

      <Card title={`2. ${STEP_TITLES.github}`} actions={<StepBadge step={step("github")} />}>
        <GitHubPanel integrations={integ.data} onChange={reload} />
      </Card>

      <Card title={`3. ${STEP_TITLES.repositories}`} actions={<StepBadge step={step("repositories")} />}>
        {repos.length === 0 ? (
          <p className="text-sm text-zinc-500">Connect GitHub first. Repositories you grant access to appear here.</p>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-zinc-500">
              One line per repo helps triage pick the right one. The <b>investigation home</b> (usually your backend) is the only repo that gets the database secret.
            </p>
            {repos.map((r) => (
              <RepoRow key={r.id} repo={r} onChange={reload} />
            ))}
          </div>
        )}
      </Card>

      <Card title={`4. ${STEP_TITLES.workflow}`} actions={<StepBadge step={step("workflow")} />}>
        <WorkflowInstructions template={repoQuery.data.workflowTemplate} file={repoQuery.data.workflowFile} />
      </Card>

      <Card title={`5. ${STEP_TITLES.connection_test}`} actions={<StepBadge step={step("connection_test")} />}>
        <p className="text-sm text-zinc-600">
          Click <b>Test connection</b> on the investigation home in step 3. It runs the workflow in your GitHub Actions and checks your Claude credential (subscription token or API key), the database (read-only) and the callback to us.
        </p>
      </Card>
    </div>
  );
}

function StepBadge({ step }: { step: SetupStep }) {
  return <Badge value={step.state === "done" ? "present" : step.state === "action_needed" ? "missing" : "unknown"} label={step.state.replace(/_/g, " ")} />;
}
