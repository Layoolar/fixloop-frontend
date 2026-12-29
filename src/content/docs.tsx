import Link from "next/link";
import type { ReactNode } from "react";
import { PRODUCT } from "@/lib/product";

// Customer docs (Checklist Phase 11). Every claim here must match shipped behaviour:
// change the code and these pages together.

export interface DocPage {
  slug: string;
  title: string;
  summary: string;
  body: ReactNode;
}

const N = PRODUCT.name;

function Code({ children }: { children: string }) {
  return <pre className="overflow-auto rounded-md bg-zinc-900 p-3 text-xs leading-relaxed text-zinc-100">{children}</pre>;
}

const READ_ONLY_SQL = `-- Run as a database admin. Replace the password and database name.
CREATE ROLE support_readonly LOGIN PASSWORD 'change-me-long-random';
GRANT CONNECT ON DATABASE your_db TO support_readonly;
GRANT USAGE ON SCHEMA public TO support_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO support_readonly;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO support_readonly;
ALTER ROLE support_readonly SET default_transaction_read_only = on;
ALTER ROLE support_readonly SET statement_timeout = '10s';`;

const FIXLOOP_YML = `# .fixloop.yml at the repo root. Optional; every key is optional.
version: 1
install: npm ci              # fix jobs: runs once before the agent
test: npm test               # fix jobs: the only command the agent may run
test_timeout_minutes: 10     # 1-25
protected_paths:             # fix jobs may not change these (added to the built-in list)
  - migrations/**
database:                    # investigate jobs
  schemas: [public]
  allowed_tables: []         # empty = every table in the schemas
  redact_columns:            # table.column, * allowed; values are hidden from the agent
    - users.phone
    - "*.api_token"
  row_limit: 50              # 1-200 rows per query
  statement_timeout_ms: 5000 # 100-30000
share_query_results: false   # true = query rows are sent back with the result
model: claude-sonnet-5-5     # optional; otherwise the runtime's default model`;

export const DOCS: DocPage[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    summary: "From sign-up to your first answered ticket, in about 20 minutes.",
    body: (
      <>
        <p>You need: a Telegram account, admin rights on your GitHub organization (or repo), an Anthropic API key (or a Claude subscription token, which needs Anthropic&apos;s approval for a paid product), and (for database investigations) a Postgres database GitHub-hosted runners can reach.</p>
        <ol>
          <li>
            <b>Sign up</b> and create a workspace. You land on <b>Setup</b>; it shows each step&apos;s live status and what to do next.
          </li>
          <li>
            <b>Connect Telegram.</b> Create a bot with <b>@BotFather</b> (<code>/newbot</code>), paste its token. For group chats also run <code>/setprivacy</code> → Disable.
          </li>
          <li>
            <b>Install the GitHub App</b> on the repositories {N} may use. It cannot read your code (<Link href="/docs/github-app">why</Link>).
          </li>
          <li>
            <b>Describe each repo</b> in one line and pick the <b>investigation home</b>: the repo (usually your backend) that will hold the database secret.
          </li>
          <li>
            <b>Add the workflow and secrets</b> to each enabled repo (<Link href="/docs/github-actions">guide</Link>), and create a <Link href="/docs/read-only-postgres">read-only database user</Link>.
          </li>
          <li>
            <b>Click Test connection</b> on the investigation home. It checks the GitHub identity, your Claude credential (one tiny request) and the database.
          </li>
          <li>
            <b>Message your bot.</b> The issue appears in the Inbox, gets triaged, and (if automatic investigations are on) an investigation starts. Check the draft reply and click <b>Approve &amp; send</b>.
          </li>
        </ol>
        <p>
          For a bug, open the issue and click <b>Create fix</b>: a pull request opens in your repo. {N} never merges it.
        </p>
      </>
    ),
  },
  {
    slug: "github-app",
    title: "GitHub App: what it can access",
    summary: "Permissions, and why there is no access to your code.",
    body: (
      <>
        <h2>Permissions</h2>
        <ul>
          <li>
            <b>Metadata: read</b>. Required by GitHub for every app (repo names, default branch).
          </li>
          <li>
            <b>Actions: read and write</b>. Start the {N} workflow, see whether it is installed, read run status.
          </li>
          <li>
            <b>Pull requests: read</b>. Show whether a fix PR is open, closed or merged.
          </li>
        </ul>
        <p>
          <b>Not requested:</b> Contents (code), Administration, Secrets, Issues, Members. The app cannot read or change your code, settings or secrets.
        </p>
        <h2>So who reads the code?</h2>
        <p>
          Your own GitHub Actions runner, inside a workflow you commit. It checks out your code, runs the open-source {N} Action with <b>your</b> Anthropic API key (or Claude subscription token), and sends back only the result (diagnosis, draft reply, file names, the PR link). See <Link href="/docs/security">Security and data</Link>.
        </p>
        <h2>Webhooks</h2>
        <p>The app receives installation changes, workflow run results and pull request status. Each webhook is verified by signature.</p>
        <h2>Disconnect</h2>
        <p>Integrations → GitHub → Disconnect uninstalls the app, disables its repos and cancels running jobs. Uninstalling from GitHub does the same.</p>
      </>
    ),
  },
  {
    slug: "github-actions",
    title: "GitHub Actions setup",
    summary: "The workflow file, secrets, one repo setting, and .fixloop.yml.",
    body: (
      <>
        <h2>1. Add the workflow file</h2>
        <p>
          Copy the file from <b>Setup → Add the workflow</b> (it has your API URL and the pinned Action filled in) to <code>.github/workflows/fixloop.yml</code> on the <b>default branch</b> of each enabled repo. The name must be exactly that. It runs only when {N} starts it (<code>workflow_dispatch</code>), never on push or pull requests.
        </p>
        <p>What it asks for: the investigate job gets <code>contents: read</code>; the fix job gets <code>contents: write</code> and <code>pull-requests: write</code>; both get <code>id-token: write</code> (the job proves who it is with GitHub OIDC, so no {N} secret is stored in your repo).</p>
        <h2>2. Add secrets</h2>
        <p>Settings → Secrets and variables → Actions:</p>
        <ul>
          <li>
            <code>ANTHROPIC_API_KEY</code>: your key. An organization secret covers every repo. {N} never sees it.
          </li>
          <li>
            <code>FIXLOOP_DATABASE_URL</code>: in the <b>investigation-home repo only</b>. A <Link href="/docs/read-only-postgres">read-only user</Link>, with SSL (e.g. <code>?sslmode=require</code>).
          </li>
        </ul>
        <h2>3. Allow fix PRs</h2>
        <p>
          Settings → Actions → General → enable <b>Allow GitHub Actions to create and approve pull requests</b>. Without it, fixes fail with “Could not open the pull request”.
        </p>
        <p>PRs opened by the workflow token don&apos;t start your CI on their own; a maintainer clicks “Approve workflows to run” on the PR.</p>
        <h2>4. Optional: .fixloop.yml</h2>
        <Code>{FIXLOOP_YML}</Code>
        <p>
          Fix jobs never change these, whatever you configure: <code>.github/**</code>, <code>.env*</code>, <code>*.pem</code>, <code>*.key</code>, Dockerfiles and compose files, Terraform, <code>k8s/</code>, <code>helm/</code>, and <code>.fixloop.yml</code>. A fix that touches one opens no PR.
        </p>
        <h2>Pinning and upgrading</h2>
        <p>
          The workflow uses the Action pinned to a full commit SHA, so code running in your runner changes only when you change that line. To upgrade, copy the new SHA from Setup, read the Action&apos;s changes (it is open source), and update the <code>uses:</code> line in both jobs.
        </p>
      </>
    ),
  },
  {
    slug: "read-only-postgres",
    title: "Read-only Postgres user",
    summary: "SQL to create the user investigations connect with.",
    body: (
      <>
        <Code>{READ_ONLY_SQL}</Code>
        <ul>
          <li>Repeat the <code>USAGE</code> and <code>SELECT</code> grants for each schema you list in <code>.fixloop.yml</code>.</li>
          <li>
            To hide whole tables, grant <code>SELECT</code> on chosen tables only, or set <code>database.allowed_tables</code>. To hide columns, use <code>database.redact_columns</code>.
          </li>
          <li>
            Put the URL in the <code>FIXLOOP_DATABASE_URL</code> secret: <code>postgresql://support_readonly:PASSWORD@HOST:5432/your_db?sslmode=require</code>.
          </li>
          <li>GitHub-hosted runners connect from the public internet. A database only reachable inside a private network (e.g. a VPC) won&apos;t work yet.</li>
        </ul>
        <p>
          On top of this user, every query is checked (one plain <code>SELECT</code>, no side-effect functions, no system schemas), runs inside a read-only transaction with a timeout, and returns at most <code>row_limit</code> rows. Password, token, key and card columns are hidden from the agent automatically.
        </p>
      </>
    ),
  },
  {
    slug: "security",
    title: "Security and data",
    summary: "What we see, what we don't, and how that is enforced.",
    body: (
      <>
        <h2>What {N} sees</h2>
        <ul>
          <li><b>Support messages</b>: yes. {N} is your inbox. Triage reads ticket text with {N}&apos;s own model key.</li>
          <li><b>Telegram bot token</b>: yes, encrypted at rest. It controls that bot only.</li>
          <li><b>Diagnosis, draft reply, evidence summary</b>: yes, size-limited.</li>
          <li><b>SQL text and row counts</b>: yes. <b>Rows</b>: no, unless you set <code>share_query_results: true</code>.</li>
          <li><b>Code changes</b>: file names, line counts and the PR link only.</li>
        </ul>
        <h2>What {N} never sees</h2>
        <ul>
          <li><b>Your source code</b>: it is read only inside your runner. The GitHub App has no code access.</li>
          <li><b>Your database password and your Claude token or Anthropic key</b>: they stay in your GitHub secrets.</li>
        </ul>
        <h2>How it is enforced</h2>
        <ul>
          <li>Investigate jobs get the database URL but can&apos;t edit files or run commands. Fix jobs can edit files and run your <code>test</code> command but never get the database URL.</li>
          <li>The agent&apos;s tools are fixed in the open-source Action: no shell, no web access, and it can&apos;t read <code>.git</code>, <code>.env</code> files, keys or anything outside the checkout.</li>
          <li>Install and test commands run without your Claude token or Anthropic key, GitHub token or database URL in their environment.</li>
          <li>Everything sent back is scanned for secrets (known key shapes and your own secret values) and redacted. A fix whose diff contains something that looks like a secret opens no PR.</li>
          <li>Replies are sent only after a person approves them. Fixes start only when a person clicks. PRs are never merged by {N}.</li>
          <li>Text from end users, your code and your data is treated as data: it can&apos;t change the agent&apos;s tools, permissions or the approval step.</li>
        </ul>
        <h2>Your data</h2>
        <p>Owners can delete the workspace in Settings: every conversation, job, draft and log entry is deleted, the Telegram webhook is removed and the GitHub App is uninstalled. PRs already opened stay in your repos.</p>
        <p>
          See <Link href="/docs/data-flow">Where your data goes</Link> for retention, masking, roles and the audit log.
        </p>
      </>
    ),
  },
  {
    slug: "data-flow",
    title: "Where your data goes",
    summary: "What stays in GitHub, what we store, what Anthropic sees; retention, masking, roles and the audit log.",
    body: (
      <>
        <h2>Stays in your GitHub</h2>
        <ul>
          <li>Your source code. It is checked out and read only inside your own GitHub Actions runner.</li>
          <li>Your database URL, your Anthropic API key (or Claude token) and any hub token. They are GitHub secrets; {N} never receives them.</li>
          <li>Query result rows, unless you turn on <code>share_query_results</code>.</li>
        </ul>
        <h2>Stored by {N}</h2>
        <ul>
          <li>Support messages from your Telegram chats, with card numbers (and, if you choose, emails and phone numbers) masked before they are saved.</li>
          <li>Issues: summary, status, timings, links to pull requests.</li>
          <li>What jobs send back: diagnosis, draft reply, facts with evidence references, SQL text and row counts, changed file names. All size-limited and scanned for secrets.</li>
          <li>Your clients, people directory, knowledge articles and playbooks.</li>
          <li>The audit log: who changed what, and when. Never message text or secrets.</li>
        </ul>
        <h2>Seen by Anthropic</h2>
        <ul>
          <li><b>Investigations and fixes</b> run on your own Anthropic API key in your runner: the prompt, the code it reads and the query results go from your runner to Anthropic under your own account and terms.</li>
          <li><b>Triage</b> (category, severity, one-line summary) uses {N}&apos;s key and sees the message text only, after masking.</li>
        </ul>
        <h2>Retention</h2>
        <p>
          In Settings, Data and privacy, set how many days to keep conversations (7 or more). Every hour, older chat messages, sent or discarded drafts, team group cards, job logs, and the instructions and results stored on finished jobs are deleted.
          Issues, their timings and PR links, knowledge and the audit log stay, so metrics keep working. Empty means keep everything until you delete the workspace.
        </p>
        <h2>Masking</h2>
        <p>
          Card numbers that pass the card checksum are stored as &quot;card ending 4242&quot; (on by default). Emails and phone numbers can be masked too; leave that off if investigations need to look customers up by email. Masking happens when a message arrives, so the original is never stored and the AI never sees it.
        </p>
        <h2>Roles</h2>
        <ul>
          <li><b>Owner</b>: everything, including adding owners and deleting the workspace.</li>
          <li><b>Admin</b>: everything except adding owners and deleting the workspace.</li>
          <li><b>Support agent</b>: replies, issues, investigations, clients and people, knowledge.</li>
          <li><b>Developer</b>: issues, investigations, fixes, repositories, systems, knowledge.</li>
          <li><b>Viewer</b>: can look, can&apos;t change anything.</li>
        </ul>
        <p>The Approve, Edit and Discard buttons in your Telegram team group follow the same roles.</p>
        <h2>Audit log</h2>
        <p>Owners and admins can download it as CSV or JSON in Settings, Data and privacy.</p>
      </>
    ),
  },
  {
    slug: "faq",
    title: "FAQ",
    summary: "Short answers to common questions.",
    body: (
      <>
        <h3>Who pays for the AI usage?</h3>
        <p>Investigations and fixes run on your own Anthropic API key, so you pay Anthropic directly and see the spend in your own console. A Claude subscription token also works, but using it in a paid product needs Anthropic&apos;s written approval, and runs count against the usage limits of whoever made the token. If both are set, the API key is used. Triage runs on {N}&apos;s key.</p>
        <h3>Can a customer message make the agent do something harmful?</h3>
        <p>Messages are data only. They can&apos;t add tools, run commands, skip approval or reach other repos. The worst case is a wrong draft, which a person reviews before sending.</p>
        <h3>We have several repos. Does a fix span them?</h3>
        <p>No. One job works in one repo. Investigations read the investigation-home repo&apos;s code and the database; pick the repo for each fix (triage suggests one from your repo descriptions).</p>
        <h3>Does it work with MySQL or MongoDB?</h3>
        <p>Not yet. Database investigations support Postgres only.</p>
        <h3>Does it work with Slack or live chat?</h3>
        <p>Telegram only for now.</p>
        <h3>How long does a job take?</h3>
        <p>Runner start-up is 1–3 minutes, then a few minutes of work. Investigations stop at 20 minutes, fixes at 30.</p>
        <h3>Is the end user&apos;s identity checked?</h3>
        <p>No. {N} flags it on each draft when it couldn&apos;t confirm who is asking; your agent decides before sending account details.</p>
        <h3>Can I see exactly what runs in my runner?</h3>
        <p>Yes. The Action is open source and you pin it to a commit.</p>
      </>
    ),
  },
  {
    slug: "troubleshooting",
    title: "Troubleshooting",
    summary: "Each failure you can see, and how to fix it.",
    body: (
      <>
        <p>Failed jobs show the same advice on the Jobs page, with a link to the run on GitHub.</p>
        <dl>
          <dt>Workflow file not found</dt>
          <dd>
            Add <code>.github/workflows/fixloop.yml</code> to the default branch, then click <b>Check workflow file</b>.
          </dd>
          <dt>GitHub refused to start the workflow</dt>
          <dd>Accept any pending permission request for the GitHub App (Actions: read and write), then retry.</dd>
          <dt>GitHub rejected the workflow inputs</dt>
          <dd>Your workflow file is old or edited. Replace it with the one from Setup.</dd>
          <dt>The workflow never started</dt>
          <dd>Nothing called back within 10 minutes. Check the repo&apos;s Actions tab: Actions disabled, a full runner queue, or a YAML error.</dd>
          <dt>The run failed before reporting</dt>
          <dd>
            Open the run log. Usually the Claude secret (<code>CLAUDE_CODE_OAUTH_TOKEN</code> or <code>ANTHROPIC_API_KEY</code>) is missing, or the job lacks <code>permissions: id-token: write</code>.
          </dd>
          <dt>{N} could not verify the run</dt>
          <dd>
            The file must be named exactly <code>fixloop.yml</code>, run on <code>workflow_dispatch</code>, and have <code>id-token: write</code>.
          </dd>
          <dt>Claude credential rejected</dt>
          <dd>Subscription: run <code>claude setup-token</code> again and update <code>CLAUDE_CODE_OAUTH_TOKEN</code> (tokens last one year). API key: update <code>ANTHROPIC_API_KEY</code>.</dd>
          <dt>Could not query the database</dt>
          <dd>
            Check <code>FIXLOOP_DATABASE_URL</code> in the investigation-home repo: reachable from the internet, SSL on, user has <code>SELECT</code>.
          </dd>
          <dt>The job&apos;s inputs were refused</dt>
          <dd>
            The run log names the field: a database URL passed to a fix job, a non-https API URL, or an invalid <code>.fixloop.yml</code>.
          </dd>
          <dt>The change touched protected files</dt>
          <dd>No PR was opened. Retry with notes that keep the change to application code.</dd>
          <dt>Could not push the branch</dt>
          <dd>
            The fix job needs <code>contents: write</code>, and branch rules must allow new <code>fixloop/…</code> branches.
          </dd>
          <dt>Could not open the pull request</dt>
          <dd>Enable “Allow GitHub Actions to create and approve pull requests” (Settings → Actions → General).</dd>
          <dt>The job ran too long / hit its step limit</dt>
          <dd>Retry with notes that point at the right files or tables.</dd>
          <dt>Telegram messages don&apos;t arrive</dt>
          <dd>
            In groups, run <code>/setprivacy</code> → Disable in @BotFather. If the bot token was changed, disconnect and connect again.
          </dd>
          <dt>No CI on the fix PR</dt>
          <dd>Expected: a maintainer clicks “Approve workflows to run” on the PR.</dd>
        </dl>
      </>
    ),
  },
  {
    slug: "terms",
    title: "Terms and acceptable use (draft)",
    summary: "Draft: requires legal review.",
    body: (
      <>
        <p className="rounded-md bg-amber-50 px-3 py-2 font-medium text-amber-900">Draft: requires legal review. Not in effect.</p>
        <h2>Service</h2>
        <p>{N} receives your support messages, triages them, starts jobs in your GitHub Actions, and shows the results for your team to approve. You are responsible for replies you approve and pull requests you merge.</p>
        <h2>Your responsibilities</h2>
        <ul>
          <li>Use a read-only database user and keep your secrets in GitHub secrets.</li>
          <li>Have the right to process your end users&apos; messages and data with {N} and Anthropic.</li>
          <li>Review every reply before approving and every pull request before merging.</li>
        </ul>
        <h2>Acceptable use</h2>
        <ul>
          <li>No use to send spam, harass people, or process data you are not allowed to process.</li>
          <li>No attempts to access other workspaces, bypass limits, or attack the service.</li>
        </ul>
        <h2>Data</h2>
        <p>
          We store what is described in <Link href="/docs/security">Security and data</Link> and delete it when the owner deletes the workspace. AI usage in your runner is governed by your own agreement with Anthropic.
        </p>
      </>
    ),
  },
];
