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

/** Pages kept out of search results and the sitemap until they are final. */
export const DRAFT_DOCS = ["terms"];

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
    summary: "Start answering in about 5 minutes; connect your app later.",
    body: (
      <>
        <h2>Level 1: start answering (no code)</h2>
        <ol>
          <li>
            <b>Sign up.</b> You land on <b>Setup</b>, one step per screen.
          </li>
          <li>
            <b>Pick where customers message you.</b> Telegram or WhatsApp with {N}&apos;s shared bot or number (one click), your own bot, Slack (“Add to Slack”) or a helpdesk.
          </li>
          <li>
            <b>Teach {N}.</b> Paste your website address, upload PDF or Word files, or type common questions and answers.
          </li>
          <li>
            <b>Try it.</b> Send a test message from your phone (or click <b>See it with demo data</b>). A suggested answer appears in the Inbox; click <b>Approve &amp; send</b>. You&apos;re live: share your support link or QR code.
          </li>
        </ol>
        <h2>Level 2: connect your app (often your developer)</h2>
        <p>
          For answers about a customer&apos;s orders and account, and for bug fixes. Click <b>Send to my developer</b> to share a link, or do it yourself:
        </p>
        <ol>
          <li>
            <b>Connect GitHub:</b> install the {N} GitHub App on your app&apos;s repositories. It cannot read your code (<Link href="/docs/github-app">why</Link>). {N} picks the main app (the one that talks to the database) by itself.
          </li>
          <li>
            <b>Add the helper:</b> one click opens GitHub with the helper file filled in; commit it. Then give Claude a key: your own Anthropic key (recommended), a Claude subscription, or {N}&apos;s trial Claude.
          </li>
          <li>
            <b>Check:</b> a connection test runs in your GitHub Actions by itself and shows each part.
          </li>
        </ol>
        <p>
          Then <b>Go deeper</b> (on Setup): connect the database without writing SQL, let fixes open pull requests, and add read-only log keys. For a bug, open the issue and click <b>Create fix</b>: a pull request opens in your repo. {N} never merges it.
        </p>
        <p>
          Prefer the terminal? <code>npx fixloop</code> walks the same steps (<Link href="/docs/github-actions">details</Link>).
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
          <li>
            <b>Secrets: read and write</b> (optional). Save a key you paste on the Setup page, already locked in your browser. The app can never read a secret&apos;s value; GitHub doesn&apos;t allow it.
          </li>
        </ul>
        <p>
          <b>Not requested:</b> Contents (code), Administration, Issues, Members. The app cannot read or change your code or settings.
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
          <li>
            GitHub-hosted runners connect from the public internet. For a database only reachable inside your network, see <Link href="/docs/private-database">Private databases</Link>.
          </li>
        </ul>
        <p>
          On top of this user, every query is checked (one plain <code>SELECT</code>, no side-effect functions, no system schemas), runs inside a read-only transaction with a timeout, and returns at most <code>row_limit</code> rows. Password, token, key and card columns are hidden from the agent automatically.
        </p>
      </>
    ),
  },
  {
    slug: "private-database",
    title: "Private databases",
    summary: "Databases only reachable inside your network (VPC, on-premises).",
    body: (
      <>
        <p>Pick one. Both keep the database password inside your network.</p>
        <h2>Option A: your own runner</h2>
        <ol>
          <li>Start a GitHub self-hosted runner on a machine that can reach the database (GitHub: Settings, Actions, Runners, New self-hosted runner). Give it a label, e.g. <code>fixloop</code>.</li>
          <li>Run <code>npx fixloop runner</code>, or set the repository variable <code>FIXLOOP_RUNS_ON</code> to <code>[&quot;self-hosted&quot;,&quot;fixloop&quot;]</code>.</li>
          <li>Keep <code>FIXLOOP_DATABASE_URL</code> as a normal <code>postgresql://</code> URL with the private host name.</li>
        </ol>
        <p>Use a dedicated machine or container: the runner also checks out your code.</p>
        <h2>Option B: the {N} connector</h2>
        <p>A small container next to the database. GitHub&apos;s own runners call it over HTTPS with a token; it checks each query again and runs it read-only.</p>
        <ol>
          <li>Build it from the open-source Action repo: <code>docker build -f connector/Dockerfile -t fixloop-connector .</code></li>
          <li>Make a token: <code>openssl rand -hex 32</code>.</li>
          <li>
            Run it inside your network with:
            <Code>{`DATABASE_URL=postgresql://support_readonly:PASSWORD@db.internal:5432/app
CONNECTOR_TOKEN=<the token>
SCHEMAS=public                # the most it will ever read
ALLOWED_TABLES=               # optional: only these tables
REDACT_COLUMNS=users.email    # optional: always hidden
ROW_LIMIT=200
STATEMENT_TIMEOUT_MS=10000
PORT=8080
# HTTPS: put it behind your load balancer, or set TLS_CERT_FILE and TLS_KEY_FILE`}</Code>
          </li>
          <li>Expose only that HTTPS port, e.g. at <code>https://fixloop-db.example.com</code>. The database itself stays private.</li>
          <li>Set <code>FIXLOOP_DATABASE_URL</code> to <code>https://fixloop:TOKEN@fixloop-db.example.com</code>. A system&apos;s other databases (<code>FIXLOOP_DB_&lt;NAME&gt;</code>) can use their own connectors.</li>
          <li>Run the connection test on the Setup page.</li>
        </ol>
        <p>
          Still use a <Link href="/docs/read-only-postgres">read-only database user</Link>. The connector logs each query (text and row count, never rows) to its output, refuses anything but one plain <code>SELECT</code>, allows 120 requests a minute by default, and requests can only narrow its limits.
        </p>
      </>
    ),
  },
  {
    slug: "log-search",
    title: "Log and error search",
    summary: "Let investigations search Sentry, Datadog, CloudWatch or Grafana Loki.",
    body: (
      <>
        <ol>
          <li>
            Add read-only keys as secrets in the investigation-home repo:
            <ul>
              <li>Sentry: <code>SENTRY_AUTH_TOKEN</code> (scopes <code>event:read</code>, <code>project:read</code>).</li>
              <li>Datadog: <code>DATADOG_API_KEY</code> and <code>DATADOG_APP_KEY</code> (scope <code>logs_read_data</code>).</li>
              <li>CloudWatch: <code>FIXLOOP_AWS_ACCESS_KEY_ID</code> and <code>FIXLOOP_AWS_SECRET_ACCESS_KEY</code> for an IAM user allowed only <code>logs:FilterLogEvents</code> on your log groups.</li>
              <li>Grafana Loki: <code>LOKI_TOKEN</code> (Grafana Cloud: <code>user-id:token</code>).</li>
            </ul>
          </li>
          <li>Copy the workflow from Setup again: it passes these secrets as <code>log-secrets</code> to investigate jobs only.</li>
          <li>
            Say which sources to use in <code>.fixloop.yml</code>:
            <Code>{`logs:
  lookback_hours: 24          # never searches further back (max 168)
  sentry: { org: acme, projects: [api] }
  datadog: { site: datadoghq.com, query: "service:api" }
  cloudwatch: { region: eu-west-1, log_groups: [/aws/lambda/api] }
  loki: { url: "https://logs-prod-012.grafana.net", selector: '{app="api"}' }`}</Code>
          </li>
        </ol>
        <p>
          Each search gets an id (<code>l1</code>, <code>l2</code>…) that facts must cite, like SQL queries. {N} receives the search text and result count; log lines only if the agent quotes them in its findings. Secrets in results are masked. Fix jobs never get log keys.
        </p>
      </>
    ),
  },
  {
    slug: "whatsapp",
    title: "WhatsApp",
    summary: `Customers message ${N}'s WhatsApp number through your support link.`,
    body: (
      <>
        <ol>
          <li>Integrations, WhatsApp: click <b>Turn on WhatsApp</b>.</li>
          <li>Copy your support link and put it where customers look for help (site, app, emails). Opening it starts a chat with your team.</li>
        </ol>
        <ul>
          <li>Each customer writes one-to-one. Their phone number tells you who they are; set their client in People once.</li>
          <li>Replies are possible only within 24 hours of the customer&apos;s last message (a WhatsApp rule). The issue page shows the time left.</li>
          <li>
            <b>Listen only</b>: {N} sends one &quot;we got your message&quot;, and your team replies from its usual channel.
          </li>
          <li>Group chats aren&apos;t possible on this number. Use Telegram or Slack for a group per client.</li>
        </ul>
      </>
    ),
  },
  {
    slug: "slack",
    title: "Slack",
    summary: "Customer channels (Slack Connect) and a team channel for approvals.",
    body: (
      <>
        <ol>
          <li>Integrations, Slack: copy the app manifest. In Slack: api.slack.com/apps, Create New App, From a manifest, paste it, then Install to Workspace.</li>
          <li>Paste the Bot User OAuth Token (<code>xoxb-…</code>) and the Signing Secret (Basic Information) into {N}.</li>
          <li>Invite the bot to each channel: <code>/invite @YourApp</code>. Shared Slack Connect channels work the same way.</li>
          <li>In {N}, set each channel to a client, <b>Customers</b>, or <b>Our team channel</b>. The team channel gets the Approve, Edit and Discard buttons.</li>
        </ol>
        <p>Only teammates whose Slack email matches their {N} login, and whose role can reply, can approve from Slack.</p>
      </>
    ),
  },
  {
    slug: "helpdesks",
    title: "Zendesk, Intercom, Freshdesk, HubSpot",
    summary: "Investigate helpdesk tickets and add the findings as a private note.",
    body: (
      <>
        <ol>
          <li>
            Integrations, Helpdesk: choose yours and paste a key:
            <ul>
              <li>Zendesk: subdomain, agent email and API token.</li>
              <li>Freshdesk: domain and API key.</li>
              <li>Intercom: access token and the app&apos;s client secret.</li>
              <li>HubSpot: a private app token with the tickets scope.</li>
            </ul>
          </li>
          <li>Copy the webhook URL and secret {N} shows (once) and follow the steps shown under it, in your helpdesk.</li>
        </ol>
        <p>
          Approving a draft adds it to the ticket as a <b>private note</b> for your agent to send; {N} doesn&apos;t reply to the customer directly. With &quot;Add the private note as soon as the investigation finishes&quot; on, the note is added as soon as the investigation finishes.
        </p>
      </>
    ),
  },
  {
    slug: "issue-trackers",
    title: "Linear, Jira, GitHub Issues",
    summary: "Turn an issue into a ticket and hear back when the fix is live.",
    body: (
      <>
        <ol>
          <li>
            Integrations, Issue tracker:
            <ul>
              <li>Linear: a personal API key and the team.</li>
              <li>Jira Cloud: site (<code>acme.atlassian.net</code>), email, API token, project key.</li>
              <li>GitHub Issues: pick a connected repo. Your GitHub App needs Issues read and write.</li>
            </ul>
          </li>
          <li>On an issue, click <b>Create in Linear</b> (or Jira, GitHub Issues). The ticket gets the summary, findings and a link back.</li>
        </ol>
        <p>When the fix is deployed, {N} comments on the ticket.</p>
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
        <h2>Saving a key from the Setup page</h2>
        <p>
          When you paste a key on the Setup page, your browser locks it with your repository&apos;s own lock from GitHub (a libsodium sealed box, the method GitHub documents) before
          anything is sent. {N} passes the locked value to GitHub and can&apos;t open it: only GitHub can. It is never stored or logged by {N}.
        </p>
        <p>
          One honest caveat: the page code that does the locking comes from {N}. If you&apos;d rather not rely on it, add the secret on GitHub&apos;s own secret page instead; the Setup page
          links to it. Saving from the page needs the optional <b>Secrets: read and write</b> permission on the GitHub App; without it, everything else still works.
        </p>
        <h2>Connecting the database without SQL</h2>
        <p>
          <b>Paste the address once:</b> your browser locks the owner address and saves it as <code>FIXLOOP_DB_OWNER_URL</code>. A job in your own GitHub Actions uses it once to create a
          login that can only read (SELECT), checks it, and locks the new address with your repository&apos;s key before sending it back. {N} saves that locked value as{" "}
          <code>FIXLOOP_DATABASE_URL</code> and deletes the owner address, whether the job worked or not. {N} never sees either address.
        </p>
        <p>
          <b>Connect Supabase:</b> you sign in to Supabase and pick a project. {N}&apos;s server runs the SQL that creates the read-only login, locks its address with your repository&apos;s
          key and saves it to GitHub. Here the new address exists on {N}&apos;s server in memory for that one request; it is never stored or logged. The Supabase sign-in is kept encrypted
          for at most 20 minutes, then deleted. If you&apos;d rather nothing pass through us, use “paste the address once” or the SQL way.
        </p>
        <h2>Trial Claude</h2>
        <p>
          During the trial you can use {N}&apos;s Claude instead of your own key. Then your code and data go to Claude through {N}&apos;s Anthropic account, not yours. {N} saves a
          pass into your GitHub as <code>FIXLOOP_PROXY_TOKEN</code>. On its own the pass does nothing: each job swaps it, together with GitHub&apos;s proof that the job really runs in
          your repository, for a key that works for that one job and stops when the job ends. {N} forwards those calls to Claude and keeps only token counts, never prompts or answers.
          The trial stops after its days or its allowance. Add your own key at any time: it is always used first.
        </p>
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
