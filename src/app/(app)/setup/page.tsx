"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useState } from "react";
import { api, can, errorMessage, type Connections, type Integrations, type ReposResponse, type SetupStatus, type SetupStep, type Shop, type WorkspaceInfo } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { PRODUCT } from "@/lib/product";
import { CopyButton } from "@/components/CopyButton";
import { GitHubPanel, RepoRow, TelegramPanel, WorkflowInstructions } from "@/components/integrations";
import {
  ActionButton,
  Fold,
  GitHubInstallGuide,
  openGitHubInstall,
  ProblemBox,
  SendToDeveloper,
} from "@/components/setup";
import { useMe } from "@/components/AppShell";
import { ProgressLink } from "@/components/progress";
import { ClaudeStep } from "@/components/secrets";
import { ChannelTiles, KnowledgeImport, LiveScreen, supportLinks, TryIt } from "@/components/level1";
import { Button, ErrorText, Spinner } from "@/components/ui";
import { BookCall, SetupHelper, StepVideo } from "@/components/polish";

// Setup as a wizard (Easy-Setup-Plan §3, Checklist Phase 21): one step per screen, plain words,
// one main button, and the technical panels under "Show developer details".

type Key = SetupStep["key"];

const TITLES: Record<Key, string> = {
  telegram: "Where do your customers message you?",
  knowledge: `Teach ${PRODUCT.name} about your product`,
  try_it: "Try it now",
  github: "Connect GitHub",
  repositories: "Your app's code",
  workflow: `Add ${PRODUCT.name}'s helper`,
  connection_test: "Check everything works",
};

const SHORT: Record<Key, string> = {
  telegram: "Channel",
  knowledge: "Teach",
  try_it: "Try it",
  github: "GitHub",
  repositories: "App code",
  workflow: "Helper",
  connection_test: "Check",
};

const GITHUB_MESSAGES: Record<string, string> = {
  connected: "GitHub is connected.",
  requested: "Request sent. Someone who manages your GitHub organization has to approve it. We'll continue once they do.",
  installation_not_yours: "That GitHub account isn't one you can manage. Try again and pick another account.",
  linked_elsewhere: `That GitHub account is already connected to another ${PRODUCT.name} workspace.`,
  state_invalid: "The link expired. Please try again.",
};

const SLACK_MESSAGES: Record<string, string> = {
  connected: "Slack is connected. Invite the bot to a channel with /invite, then messages there reach your inbox.",
  cancelled: "Slack wasn't connected: the request was cancelled.",
  not_allowed: "Only an owner or admin can connect Slack.",
  state_invalid: "The link expired. Please try again.",
};

function GitHubNotice() {
  const q = useSearchParams();
  const slack = q.get("slack");
  if (slack) {
    const text = SLACK_MESSAGES[slack === "error" ? (q.get("reason") ?? "") : slack] ?? "Connecting Slack didn't work. Please try again.";
    return <p className={`rounded-md px-3 py-2 text-sm ${slack === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"}`}>{text}</p>;
  }
  const gh = q.get("github");
  if (!gh) return null;
  const text = GITHUB_MESSAGES[gh === "error" ? (q.get("reason") ?? "") : gh] ?? (gh === "error" ? "Connecting GitHub didn't work. Please try again." : "");
  if (!text) return null;
  return <p className={`rounded-md px-3 py-2 text-sm ${gh === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"}`}>{text}</p>;
}

export default function SetupPage() {
  // Progress comes from the server (what is really connected), so it survives reloads and devices.
  // Polling also lets the server notice the helper file and start the check by itself.
  const status = useApi<SetupStatus>("/workspace/setup", 5000);
  const integ = useApi<Integrations>("/integrations");
  const repoQuery = useApi<ReposResponse>("/github/repositories", 10000);
  const ws = useApi<WorkspaceInfo>("/workspace");
  const conns = useApi<Connections>("/connections", 10000);
  const shopQuery = useApi<{ shop: Shop | null }>("/shops", 10000);
  const me = useMe();
  // A reminder email links to ?step=<key>: open that step.
  const [picked, setPicked] = useState<Key | null>(() => {
    const k = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("step");
    return k && k in TITLES ? (k as Key) : null;
  });
  // The step shown first stays on screen when it finishes, so nobody is pulled away mid-task;
  // "Next" moves on.
  const [pinned, setPinned] = useState<Key | "live" | null>(null);
  const { reload: r1 } = status;
  const { reload: r2 } = integ;
  const { reload: r3 } = repoQuery;
  const { reload: r4 } = conns;
  const reload = useCallback(() => {
    r1();
    r2();
    r3();
    r4();
  }, [r1, r2, r3, r4]);

  const error = status.error || integ.error || repoQuery.error;
  if (!status.data || !integ.data || !repoQuery.data) return error ? <ErrorText>{error}</ErrorText> : <Spinner />;
  // A developer who joined through "Send to my developer" sees only the technical steps.
  const devView = me?.role === "developer";
  // A shop is finished after "Start answering". The app steps come back if they start connecting one.
  const githubStep = status.data.steps.find((s) => s.key === "github");
  const shopOnly = !devView && status.data.shop && githubStep?.state === "todo" && status.data.steps.find((s) => s.key === picked)?.level !== 2;
  const steps = devView ? status.data.steps.filter((s) => s.level === 2) : shopOnly ? status.data.steps.filter((s) => s.level === 1) : status.data.steps;
  const devDone = devView && steps.every((s) => s.state === "done");
  const firstOpen = steps.find((s) => s.state !== "done")?.key ?? (shopOnly ? "live" : "connection_test");
  if (pinned === null) setPinned(firstOpen);
  const level2Open = steps.find((s) => s.level === 2 && s.state !== "done")?.key ?? "github";
  const shop = shopQuery.data?.shop ?? null;
  const links = supportLinks(integ.data, conns.data, shop);
  const step = steps.find((s) => s.key === (picked ?? pinned ?? firstOpen)) ?? steps.at(-1)!;
  const current = step.key;
  const index = steps.findIndex((s) => s.key === current);
  const doneCount = steps.filter((s) => s.state === "done").length;
  const repos = repoQuery.data.repositories;
  const home = repos.find((r) => r.enabled && r.isInvestigationHome);
  const accountLogin = integ.data.github.find((g) => g.status === "active" && g.accountType === "Organization")?.accountLogin;
  const next = () => setPicked(steps[index + 1]?.key ?? null);
  const common = { home, accountLogin, onGoToStep: (k: Key) => setPicked(k), onChange: reload };
  const showLive = !devView && status.data.live && !picked && steps.find((s) => s.key === (pinned ?? firstOpen))?.level !== 1;

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">{devView ? `Connect ${me?.workspace.name ?? "the"} app to ${PRODUCT.name}` : `Set up ${PRODUCT.name}`}</h1>
          <span className="text-sm text-zinc-500">
            {doneCount} of {steps.length} done
          </span>
        </div>
        {can(me, "members") && !status.data.complete && <ProgressLink />}
        {!status.data.complete && <BookCall />}
        <div className="h-2 overflow-hidden rounded-full bg-zinc-200" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={doneCount}>
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
        </div>
        <nav aria-label="Setup steps" className="flex flex-wrap items-center gap-2">
          {steps.map((s, i) => (
            <span key={s.key} className="contents">
              {(i === 0 || steps[i - 1]!.level !== s.level) && <span className="text-xs font-medium uppercase tracking-wide text-zinc-400">{s.level === 1 ? "Start answering" : "Connect your app"}</span>}
            <button
              key={s.key}
              type="button"
              onClick={() => setPicked(s.key)}
              aria-current={s.key === current && !showLive ? "step" : undefined}
              className={`rounded-full px-3 py-1 text-sm ${s.key === current && !showLive ? "bg-zinc-900 text-white" : s.state === "done" ? "bg-emerald-50 text-emerald-800" : s.state === "action_needed" ? "bg-amber-50 text-amber-800" : "bg-zinc-100 text-zinc-600"}`}
            >
              {s.state === "done" ? "✓" : s.state === "action_needed" ? "!" : i + 1} {SHORT[s.key]}
            </button>
            </span>
          ))}
        </nav>
      </div>

      <Suspense fallback={null}>
        <GitHubNotice />
      </Suspense>
      <ErrorText>{error}</ErrorText>

      {devDone && !picked ? (
        <section className="flex flex-col gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-6">
          <h2 className="text-lg font-semibold text-emerald-900">All done, thank you</h2>
          <p className="text-emerald-900">The app is connected and checked. {PRODUCT.name} can now look up orders and accounts (read-only) and suggest fixes. Let your team know.</p>
          <p className="text-emerald-900">
            Next: connect the database and logs on{" "}
            <Link href="/setup/deeper" className="font-medium underline">
              Go deeper
            </Link>
            .
          </p>
        </section>
      ) : showLive ? (
        <LiveScreen links={links} shop={shop} level2Done={status.data.complete && !shopOnly} onConnectApp={() => setPicked(level2Open)} />
      ) : (
        <section className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-6">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-zinc-500">
              Step {index + 1} of {steps.length}
            </p>
            <h2 className="text-lg font-semibold">{TITLES[current]}</h2>
          </div>
          <StepVideo step={current} title={TITLES[current]} />

          {step.state === "done" ? (
            <p className="rounded-md bg-emerald-50 px-3 py-2 text-emerald-900">✓ {step.detail}</p>
          ) : step.state === "action_needed" && step.key !== "repositories" && step.key !== "knowledge" ? (
            <ProblemBox title={step.detail} why={step.why}>
              <div className="flex flex-wrap items-start gap-2">
                {step.action && <ActionButton action={step.action} {...common} />}
                {step.level === 2 && step.action !== "send_to_developer" && <SendToDeveloper />}
              </div>
            </ProblemBox>
          ) : null}

          <StepBody step={step} data={{ integ: integ.data, conns: conns.data, shop, links, repos: repoQuery.data, workspaceName: ws.data?.workspace.name ?? "" }} home={home} common={common} reload={reload} />

          {step.fix && step.state !== "done" && (
            <Fold label="Show developer details">
              <p>
                {step.fix} {step.copy && <CopyButton text={step.copy} />}
              </p>
            </Fold>
          )}

          <div className="flex items-center justify-between border-t border-zinc-100 pt-4">
            <Button variant="ghost" disabled={index === 0} onClick={() => setPicked(steps[index - 1]?.key ?? null)}>
              ← Back
            </Button>
            {status.data.live && step.level === 1 && steps[index + 1]?.level !== 1 ? (
              <Button
                onClick={() => {
                  setPicked(null);
                  setPinned(shopOnly ? "live" : level2Open);
                }}
              >
                Finish →
              </Button>
            ) : (
              index < steps.length - 1 && (
                <Button variant={step.state === "done" ? "primary" : "ghost"} onClick={next}>
                  {step.state === "done" ? "Next →" : "Skip for now →"}
                </Button>
              )
            )}
          </div>
        </section>
      )}
      {!status.data.complete && <SetupHelper />}
    </div>
  );
}

type Common = Parameters<typeof ActionButton>[0] extends infer P ? Omit<P & object, "action" | "variant"> : never;

function StepBody({
  step,
  data,
  home,
  common,
  reload,
}: {
  step: SetupStep;
  data: { integ: Integrations; conns: Connections | null; shop: Shop | null; links: ReturnType<typeof supportLinks>; repos: ReposResponse; workspaceName: string };
  home: ReposResponse["repositories"][number] | undefined;
  common: Common;
  reload: () => void;
}) {
  switch (step.key) {
    case "telegram":
      return (
        <div className="flex flex-col gap-4">
          <p className="text-zinc-700">Pick the app your customers already use to contact you. Their messages land in your {PRODUCT.name} inbox. You can add more later.</p>
          <ChannelTiles integ={data.integ} conns={data.conns} shop={data.shop} onChange={reload} />
          <Fold label="Why we need this">
            <p>{PRODUCT.name} reads the messages customers send there, sorts them and suggests an answer. You approve every answer before it&apos;s sent.</p>
          </Fold>
          <Fold label="Show developer details">
            <TelegramPanel integrations={data.integ} onChange={reload} />
          </Fold>
        </div>
      );
    case "knowledge":
      return (
        <div className="flex flex-col gap-4">
          <p className="text-zinc-700">Give {PRODUCT.name} your website, a few files or common questions. It uses them to suggest answers.</p>
          <KnowledgeImport onChange={reload} />
          <Fold label="Why we need this">
            <p>Suggested answers come only from what you teach here, so they match your prices, policies and tone. Nothing here is shown to other companies.</p>
          </Fold>
        </div>
      );
    case "try_it":
      return <TryIt links={data.links} done={step.state === "done"} />;
    case "github":
      return <GitHubStep step={step} integ={data.integ} reload={reload} />;
    case "repositories":
      return <ReposStep step={step} repos={data.repos} workspaceName={data.workspaceName} reload={reload} />;
    case "workflow":
      return <HelperStep step={step} home={home} repos={data.repos} />;
    case "connection_test":
      return (
        <div className="flex flex-col gap-3">
          {step.state === "todo" && step.detail.startsWith("Checking") ? (
            <p className="flex items-center gap-2 text-zinc-700">
              <span className="inline-block h-3 w-3 animate-pulse rounded-full bg-amber-400" /> {step.detail}
            </p>
          ) : step.state === "todo" ? (
            <p className="text-zinc-700">{step.detail}</p>
          ) : null}
          {step.state === "todo" && step.action === "run_test" && <ActionButton action="run_test" {...common} />}
          <Fold label="Why we need this">
            <p>
              We start {PRODUCT.name}&apos;s helper once in your GitHub. It checks your Claude key, your database if you added one, and that it can report back to us. It takes about 1–2 minutes.
            </p>
          </Fold>
        </div>
      );
  }
}

function GitHubStep({ step, integ, reload }: { step: SetupStep; integ: Integrations; reload: () => void }) {
  const [error, setError] = useState("");
  return (
    <div className="flex flex-col gap-4">
      {step.state !== "done" && (
        <>
          <p className="text-zinc-700">Connect the GitHub account where your app&apos;s code lives. This is how {PRODUCT.name} looks into problems for you.</p>
          <GitHubInstallGuide />
          <div className="flex flex-wrap gap-2">
            <Button className="px-4 py-2 text-base" onClick={() => openGitHubInstall(setError)}>
              Connect GitHub
            </Button>
            <SendToDeveloper />
          </div>
          <ErrorText>{error}</ErrorText>
        </>
      )}
      <Fold label="Why we need this">
        <p>
          {PRODUCT.name}&apos;s helper runs inside your own GitHub, so your code never leaves it. The connection only lets us start that helper and see how it went. We can&apos;t read your code.
        </p>
      </Fold>
      <Fold label="Show developer details">
        <GitHubPanel integrations={integ} onChange={reload} />
      </Fold>
    </div>
  );
}

function ReposStep({ step, repos, workspaceName, reload }: { step: SetupStep; repos: ReposResponse; workspaceName: string; reload: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const enabled = repos.repositories.filter((r) => r.enabled);
  const home = enabled.find((r) => r.isInvestigationHome);
  const candidates = enabled.filter((r) => (step.candidates ?? []).includes(r.id));
  const others = enabled.filter((r) => !r.isInvestigationHome);
  const loose = enabled.filter((r) => !r.systemId);

  async function choose(id: string) {
    setBusy(true);
    setError("");
    try {
      await api(`/github/repositories/${id}`, { method: "PATCH", body: { isInvestigationHome: true } });
      reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function groupAsProduct() {
    setBusy(true);
    setError("");
    try {
      await api("/systems", { method: "POST", body: { name: workspaceName || "My product", repositoryIds: loose.map((r) => r.id) } });
      reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {step.action === "choose_home" ? (
        <>
          <p className="text-zinc-700">Which one talks to your database? Usually it&apos;s your backend. You can change this later.</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {candidates.map((r) => (
              <button
                key={r.id}
                type="button"
                disabled={busy}
                onClick={() => choose(r.id)}
                className="flex flex-col items-start gap-1 rounded-lg border border-zinc-300 bg-white p-4 text-left hover:border-zinc-900 disabled:opacity-50"
              >
                <span className="font-medium">{r.fullName}</span>
                <span className="text-sm text-zinc-500">{r.description ?? r.language ?? "No description"}</span>
              </button>
            ))}
          </div>
        </>
      ) : home ? (
        <ul className="flex flex-col gap-2">
          <li className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
            <p className="font-medium">
              {home.fullName} <span className="text-sm font-normal text-emerald-800">· main app (has the database)</span>
            </p>
            <p className="text-sm text-zinc-600">{home.description ?? "We'll write a short description when we first check everything works."}</p>
          </li>
          {others.map((r) => (
            <li key={r.id} className="rounded-lg border border-zinc-200 p-3">
              <p className="font-medium">
                {r.fullName} <span className="text-sm font-normal text-zinc-500">· other part</span>
              </p>
              {r.description && <p className="text-sm text-zinc-600">{r.description}</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-zinc-700">Once GitHub is connected, your app&apos;s code shows up here. We pick the main one for you.</p>
      )}

      {home && loose.length > 1 && (
        <div className="flex flex-col gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
          <p className="font-medium">Treat these {loose.length} as one product?</p>
          <p className="text-sm text-zinc-600">If they work together (for example a website and its backend), {PRODUCT.name} can follow a problem from one to the other.</p>
          <div>
            <Button variant="secondary" disabled={busy} onClick={groupAsProduct}>
              Yes, they&apos;re one product
            </Button>
          </div>
        </div>
      )}
      <ErrorText>{error}</ErrorText>

      <Fold label="Why we need this">
        <p>The main app is the one that can look at your database, read-only, to answer questions like “where is my order?”. The other parts can still get fixes.</p>
      </Fold>
      <Fold label="Show developer details">
        <p>The main app is the “investigation home”: the only repository that gets the read-only database secret. Descriptions help sorting pick the right repository.</p>
        {repos.repositories.map((r) => (
          <RepoRow key={r.id} repo={r} onChange={reload} />
        ))}
      </Fold>
    </div>
  );
}

function HelperStep({ step, home, repos }: { step: SetupStep; home: ReposResponse["repositories"][number] | undefined; repos: ReposResponse }) {
  if (!home) return <p className="text-zinc-700">Choose your main app first.</p>;
  const fileDone = home.workflowStatus === "present";
  return (
    <div className="flex flex-col gap-5">
      <p className="text-zinc-700">
        Two small things in GitHub, about 2 minutes. {PRODUCT.name}&apos;s helper runs in your GitHub using your own Claude key, so your code and data stay with you.
      </p>

      <div className={`flex flex-col gap-2 rounded-lg border p-4 ${fileDone ? "border-emerald-200 bg-emerald-50" : "border-zinc-200"}`}>
        <p className="font-medium">{fileDone ? "✓ The helper file is in place" : "1. Add the helper file"}</p>
        {!fileDone && (
          <>
            <ol className="ml-5 list-decimal text-sm text-zinc-700">
              <li>Click the button below. GitHub opens with the file already written.</li>
              <li>On GitHub, click the green “Commit changes” button (twice if asked).</li>
              <li>Come back here. We notice it within a few seconds.</li>
            </ol>
            <div>
              {home.helperFileUrl ? (
                <a href={home.helperFileUrl} target="_blank" rel="noreferrer" className="inline-block rounded-md bg-zinc-900 px-4 py-2 text-base font-medium text-white hover:bg-zinc-700">
                  Add the helper file to GitHub ↗
                </a>
              ) : (
                <p className="text-sm text-zinc-600">Copy the file from the developer details below.</p>
              )}
            </div>
          </>
        )}
      </div>

      <div className="rounded-lg border border-zinc-200 p-4">
        <ClaudeStep repo={home} />
      </div>

      <div className="flex flex-wrap gap-2">
        <SendToDeveloper />
      </div>

      <Fold label="Why we need this">
        <p>The helper file tells GitHub how to run {PRODUCT.name}&apos;s helper when a question needs looking into. The Claude key pays for the AI under your own Anthropic account.</p>
      </Fold>
      <Fold label="Show developer details">
        <p>
          Use a Claude subscription instead of an API key: run <code>claude setup-token</code> and save the result as <code>CLAUDE_CODE_OAUTH_TOKEN</code>. Repositories other than the main app only need the file for fixes. {step.fix}
        </p>
        <WorkflowInstructions template={repos.workflowTemplate} file={repos.workflowFile} />
      </Fold>
    </div>
  );
}
