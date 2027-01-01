import Link from "next/link";
import type { ReactNode } from "react";
import { PluginSteps } from "@/components/plugin-steps";
import { PLUGIN } from "@/lib/plugin";
import { PRODUCT } from "@/lib/product";

// Customer docs (Checklist Phase 11). Every claim here must match shipped behaviour:
// change the code and these pages together.

export interface DocPage {
  slug: string;
  title: string;
  summary: string;
  body: ReactNode;
}

/** Pages kept out of search results and the sitemap until they are final. (The draft terms moved to /terms.) */
export const DRAFT_DOCS: string[] = [];

/** Sidebar and index sections, in reading order. Pages not listed here show last, without a heading. */
const GROUPS: Array<{ title: string; slugs: string[] }> = [
  { title: "Start answering", slugs: ["getting-started", "setup-wizard", "knowledge", "quick-answers", "demo-data", "setup-helper"] },
  { title: "Channels", slugs: ["telegram", "whatsapp", "slack", "helpdesks", "woocommerce"] },
  { title: "Connect your app", slugs: ["send-to-developer", "connect-github", "helper-file", "claude-key", "trial-claude", "save-keys", "connection-test"] },
  { title: "Go deeper", slugs: ["go-deeper", "connect-database", "connect-supabase", "fix-pull-requests", "log-search", "issue-trackers"] },
  { title: "Help", slugs: ["connection-errors", "troubleshooting", "faq"] },
  { title: "Security", slugs: ["security", "data-flow", "github-app"] },
  { title: "For developers", slugs: ["github-actions", "read-only-postgres", "private-database", "command-line"] },
];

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
knowledge:                   # more folders with runbooks for investigations
  - docs/help
database:                    # investigate jobs
  schemas: [public]
  allowed_tables: []         # empty = every table in the schemas
  redact_columns:            # table.column, * allowed; values are hidden from the agent
    - users.phone
    - "*.api_token"
  row_limit: 50              # 1-200 rows per query
  statement_timeout_ms: 5000 # 100-30000
share_query_results: false   # true = query rows are sent back with the result
model: claude-opus-5-5       # optional; this is the default for investigations and fixes`;

const RLS_SQL = `CREATE POLICY "support read" ON public.orders
  FOR SELECT TO "the_login_name" USING (true);`;

// Once the CLI is published to npm, this becomes one line: npx fixloop init --api <url>
const CLI_INSTALL = `git clone https://github.com/Layoolar/fixloop-cli
cd fixloop-cli
pnpm install
pnpm build
node dist/index.js init --api https://YOUR-API-ADDRESS`;

const DROP_ROLE_SQL = `DROP OWNED BY "the_login_name";
DROP ROLE "the_login_name";`;

export const DOCS: DocPage[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    summary: `What ${N} does, and the two levels of setup.`,
    body: (
      <>
        <p>
          Customers message you on WhatsApp, Telegram, Slack or your helpdesk. {N} collects the messages in one inbox and writes a suggested answer. You read it, change it if needed, and
          approve it.
        </p>
        <h2>Level 1: start answering (no code)</h2>
        <ol>
          <li>Create your workspace: company name, email and a password.</li>
          <li>
            Pick where customers message you: <Link href="/docs/whatsapp">WhatsApp</Link>, <Link href="/docs/telegram">Telegram</Link>, <Link href="/docs/slack">Slack</Link>, a{" "}
            <Link href="/docs/helpdesks">helpdesk</Link> or your <Link href="/docs/woocommerce">WooCommerce shop</Link>.
          </li>
          <li>
            <Link href="/docs/knowledge">Teach {N} about your product</Link> from your website, files or typed questions.
          </li>
          <li>Send yourself a test question and approve the answer. You’re live.</li>
        </ol>
        <p>
          This level answers general questions, like “How long does delivery take?”. See <Link href="/docs/quick-answers">Quick answers</Link>.
        </p>
        <p>
          On <Link href="/docs/woocommerce">WooCommerce</Link>, it also answers order questions, and you can stop here.
        </p>
        <h2>Level 2: connect your app (often your developer)</h2>
        <p>
          This level lets {N} look into your code, and then your database, for questions like “Where is my order?”. It can also suggest bug fixes.
        </p>
        <p>
          Not technical? <Link href="/docs/send-to-developer">Send it to your developer</Link>. They need access to your company’s GitHub, the website where your app’s code is kept.
        </p>
        <h2>Just looking?</h2>
        <p>
          <Link href="/docs/demo-data">See it with demo data</Link>. You don’t need to connect anything.
        </p>
      </>
    ),
  },
  {
    slug: "setup-wizard",
    title: "The setup wizard",
    summary: "The seven steps on the Setup page, and how to move between them.",
    body: (
      <>
        <p>
          Open <b>Setup</b> in the top menu. It shows one step at a time. Progress is based on what is really connected, so you can close the page and come back later.
        </p>
        <h2>Start answering</h2>
        <ol>
          <li>
            <b>Channel:</b> pick where customers message you.
          </li>
          <li>
            <b>Teach:</b> add your website, files or common questions.
          </li>
          <li>
            <b>Try it:</b> scan the QR code with your phone and send a question. On Slack, write a question in a channel the bot is in. On a helpdesk, create a test ticket.
          </li>
        </ol>
        <p>
          When all three are done you see <b>You’re live</b>, with your WhatsApp or Telegram support link and QR code to share. With a WooCommerce shop, setup ends here.
        </p>
        <h2>Connect your app</h2>
        <ol start={4}>
          <li>
            <b>GitHub:</b> <Link href="/docs/connect-github">connect the account that holds your app’s code</Link>.
          </li>
          <li>
            <b>App code:</b> {N} picks your main app, the one that talks to your database. It asks only when it can’t tell.
          </li>
          <li>
            <b>Helper:</b> <Link href="/docs/claude-key">give it a Claude key</Link> and <Link href="/docs/helper-file">add the helper file</Link>.
          </li>
          <li>
            <b>Check:</b> a <Link href="/docs/connection-test">test</Link> confirms everything works.
          </li>
        </ol>
        <h2>Good to know</h2>
        <ul>
          <li>Click any step’s name to jump to it, or <b>Skip for now</b> to move on.</li>
          <li>
            <b>Why we need this</b> explains a step. <b>Show developer details</b> has the technical version.
          </li>
          <li>A step marked “!” needs your attention. It says what happened and shows a button to fix it.</li>
          <li>Someone with the Developer role sees only the last four steps.</li>
          <li>If you stop halfway, you may get a reminder email with a link to your next step. There are never more than two.</li>
        </ul>
      </>
    ),
  },
  {
    slug: "knowledge",
    title: `Teach ${N} about your product`,
    summary: "Add your website, files, or questions and answers to Knowledge.",
    body: (
      <>
        <p>
          <b>Knowledge</b> is what {N} knows about your company. Add to it in the <b>Teach</b> step of Setup, or any time on the <b>Knowledge</b> page. Everyone except viewers can change it.
        </p>
        <h2>From your website</h2>
        <ol>
          <li>Type your website or help-center address and click <b>Read my website</b>.</li>
          <li>Wait up to 2 minutes. You can carry on with other steps.</li>
          <li>Each page becomes an article. Check them on the Knowledge page.</li>
        </ol>
        <ul>
          <li>It reads up to 40 public pages on the same site. It skips sign-in, cart and checkout pages, and pages your site asks robots not to read.</li>
          <li>
            A help center on another address, like help.example.com, is a separate site. {N} keeps one website at a time, so reading a second one replaces the first. Upload the rest as files.
          </li>
          <li>
            Your website changed? Click <b>Read again</b>. This replaces every website article, including your edits to them. Files and typed questions stay.
          </li>
        </ul>
        <h2>From files</h2>
        <ul>
          <li>Click <b>Choose files</b>. PDF, Word (.docx) and text files work, up to 10 MB each and 10 at a time.</li>
          <li>Uploading a file with the same name replaces the old one.</li>
          <li>Scanned pages (pictures of text) can’t be read. Old .doc files need saving as .docx first.</li>
        </ul>
        <h2>By typing</h2>
        <p>Type a question customers often ask and your answer, then click <b>Save question</b>.</p>
        <h2>If your website can’t be read</h2>
        <dl>
          <dt>“We couldn’t find readable pages at that address”</dt>
          <dd>The pages may have very little text, need a sign-in, or only show their text after scripts run. Upload files or type questions instead.</dd>
          <dt>“The site asks robots not to read this address”</dt>
          <dd>Your site’s robots.txt file blocks it. Ask whoever runs the site to allow it, or upload files.</dd>
          <dt>“We couldn’t find …” or “That address isn’t public”</dt>
          <dd>Check the spelling, and that the address opens in a browser outside your office network.</dd>
        </dl>
        <h2>Tips for better answers</h2>
        <ul>
          <li>Keep one topic per article. Quick answers use up to 6 matching articles and read only about the first 4,000 characters of each.</li>
          <li>Use the words your customers use.</li>
          <li>Don’t add passwords or customer data.</li>
        </ul>
      </>
    ),
  },
  {
    slug: "quick-answers",
    title: "Quick answers",
    summary: "Suggested answers written from your Knowledge, without connecting your app.",
    body: (
      <>
        <h2>How it works</h2>
        <ol>
          <li>A customer writes to you.</li>
          <li>{N} finds the articles in your Knowledge that match the question.</li>
          <li>
            It writes a suggested answer. Open the message in your <b>Inbox</b> to see it.
          </li>
          <li>
            Change the text if you like, then click <b>Approve &amp; send</b>. Click <b>Discard</b> if you don’t want it.
          </li>
        </ol>
        <p>
          Helpdesk tickets work differently: the suggestion is added to the ticket as a private note, and your team replies from there. See <Link href="/docs/helpdesks">Helpdesks</Link>.
        </p>
        <h2>When it can’t answer</h2>
        <p>The suggestion is then a polite holding reply, with a note only your team sees:</p>
        <ul>
          <li>
            <b>“Not covered by your Knowledge”:</b> <Link href="/docs/knowledge">add the answer</Link>, so it’s there next time.
          </li>
          <li>
            <b>“Needs account data”:</b> the question is about one customer’s order or account. <Link href="/docs/connect-github">Connect your app</Link> to answer these.
          </li>
        </ul>
        <h2>Good to know</h2>
        <ul>
          <li>It uses only the conversation, your Knowledge, your company name and your style notes (Settings, Draft style). It never sees your code or database.</li>
          <li>Answers go to customers only after a person approves them.</li>
          <li>Two short messages are automatic: a hello when someone opens your WhatsApp or Telegram link, and “we got your message”. You can change the second one or turn it off in Settings, Instant acknowledgement.</li>
          <li>Once your app is connected, {N} starts an investigation instead when a message needs one.</li>
        </ul>
      </>
    ),
  },
  {
    slug: "demo-data",
    title: "See it with demo data",
    summary: "Two sample conversations, so you can look around before connecting anything.",
    body: (
      <>
        <h2>Add it</h2>
        <ol>
          <li>
            Open the <b>Inbox</b> while “Needs you” is empty, or the <b>Try it</b> step in Setup once you have a WhatsApp or Telegram link.
          </li>
          <li>Click <b>See it with demo data</b>.</li>
          <li>
            Open the inbox. One example is a quick answer from Knowledge. The other shows an answer that came from looking up an order.
          </li>
        </ol>
        <p>Approving a demo answer sends nothing to anyone.</p>
        <h2>Remove it</h2>
        <p>
          Go to <b>Settings, Data and privacy</b> and click <b>Remove demo data</b>. Only the samples are deleted.
        </p>
        <h2>Good to know</h2>
        <ul>
          <li>Owners and admins can add and remove demo data.</li>
          <li>Demo data also ticks the <b>Try it</b> step. Still send yourself a real test message before you share your support link.</li>
        </ul>
      </>
    ),
  },
  {
    slug: "setup-helper",
    title: "Ask the setup helper",
    summary: "A chat on the Setup page that answers setup questions.",
    body: (
      <>
        <ol>
          <li>
            At the bottom of <b>Setup</b>, click <b>Stuck? Ask the setup helper</b>.
          </li>
          <li>Ask in your own words, like “Where do I find my database address?”.</li>
        </ol>
        <ul>
          <li>It knows the setup guide and which of your steps are done. It doesn’t see your keys, code, database or customer messages.</li>
          <li>
            <b>Never paste keys or passwords into the chat.</b> They belong in the paste boxes on the setup steps.
          </li>
          <li>It only explains. It can’t change your setup.</li>
          <li>It disappears when every setup step is done.</li>
        </ul>
        <p>
          Still stuck? <Link href="/docs/send-to-developer">Send the step to your developer</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "telegram",
    title: "Telegram",
    summary: `Use ${N}'s bot or your own, in private chats and groups.`,
    body: (
      <>
        <h2>The quick way</h2>
        <ol>
          <li>
            In Setup, on the Telegram tile, click <b>Use Telegram</b>. There is no bot to create.
          </li>
          <li>Share your support link or QR code. Anyone who opens it can message your team.</li>
        </ol>
        <h2>Use your own bot (your name and picture)</h2>
        <ol>
          <li>
            In Telegram, message <b>@BotFather</b>, send <code>/newbot</code> and follow the steps.
          </li>
          <li>
            For group chats, also send <code>/setprivacy</code>, pick your bot and choose <b>Disable</b>. Otherwise it can’t see group messages.
          </li>
          <li>
            In {N}, open <b>Integrations, Telegram</b>, paste the token BotFather gave you and click <b>Connect</b>. If {N}’s bot is already on, disconnect it first.
          </li>
        </ol>
        <h2>Connect a group</h2>
        <ol>
          <li>
            In Integrations, Telegram, under <b>Connect a group</b>, pick a client or <b>Your own team’s group</b>.
          </li>
          <li>
            Click <b>Make link</b>, open the link and choose the group. It works once, for 24 hours.
          </li>
        </ol>
        <p>
          Your team group gets alerts with Approve, Edit and Discard buttons. To use them, each teammate links their account in <b>Settings, Your Telegram</b>.
        </p>
        <p>In customer groups, {N} opens an issue only for messages that look like a support request, or that mention the bot.</p>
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
          <li>
            In Setup, on the WhatsApp tile, click <b>Use WhatsApp</b>. There is nothing to set up with Meta, WhatsApp’s owner.
          </li>
          <li>Put your support link where customers look for help: your site, app, emails or receipts. Opening it starts a chat with your team.</li>
        </ol>
        <ul>
          <li>Customers must open your link the first time. That’s how {N} knows the chat is for your company.</li>
          <li>You can reply only within 24 hours of the customer’s last message. This is a WhatsApp rule. The message’s page shows the time left.</li>
          <li>
            <b>Listen only</b> (Integrations, WhatsApp): your team replies from its usual channel, not from {N}.
          </li>
          <li>Group chats aren’t possible on this number. Use Telegram or Slack for groups.</li>
        </ul>
        <p>If the tile says “Coming soon on this server”, WhatsApp isn’t available yet. Pick another channel for now.</p>
      </>
    ),
  },
  {
    slug: "slack",
    title: "Slack",
    summary: "Customer channels (including shared ones) and a team channel for approvals.",
    body: (
      <>
        <h2>Connect</h2>
        <ol>
          <li>
            In Setup, on the Slack tile, click <b>Add to Slack</b> and approve it in Slack.
          </li>
          <li>
            In each Slack channel you want to use, type <code>/invite</code> and pick the bot. Channels shared with other companies (Slack Connect) work the same way.
          </li>
          <li>
            In {N}, open <b>Integrations, Slack</b> and say what each channel is: a client, <b>Customers</b>, or <b>Our team channel</b>.
          </li>
        </ol>
        <p>
          Your team channel gets Approve, Edit and Discard buttons. They work for teammates whose Slack email matches their {N} login and whose role can send replies.
        </p>
        <h2>If you see “Connect Slack” instead</h2>
        <p>One-click isn’t available, so you connect your own Slack app. Open Integrations, Slack:</p>
        <ol>
          <li>
            Copy the app manifest (a ready-made description of the app). At api.slack.com/apps choose <b>Create New App</b>, <b>From a manifest</b>, and paste it.
          </li>
          <li>
            Click <b>Install to Workspace</b>.
          </li>
          <li>
            Copy the <b>Bot User OAuth Token</b> (starts with <code>xoxb-</code>) and the <b>Signing Secret</b> into {N}.
          </li>
        </ol>
      </>
    ),
  },
  {
    slug: "helpdesks",
    title: "Zendesk, Intercom, Freshdesk, HubSpot",
    summary: "Get findings and a suggested reply as a private note on each ticket.",
    body: (
      <>
        <ol>
          <li>
            Open <b>Integrations, Helpdesk</b>, choose yours and paste its key:
            <ul>
              <li>Zendesk: subdomain, agent email and API token.</li>
              <li>Freshdesk: domain and API key.</li>
              <li>Intercom: access token and the app’s client secret.</li>
              <li>
                HubSpot: a private app token with the <code>tickets</code> and <code>crm.objects.contacts.read</code> scopes (permissions).
              </li>
            </ul>
          </li>
          <li>
            {N} then shows a web address, and a secret for most helpdesks. Follow the steps under it in your helpdesk, so it can tell {N} about new tickets. The secret is shown once.
          </li>
          <li>Create a test ticket. It should appear in your inbox.</li>
        </ol>
        <p>
          Each suggested answer is added to the ticket as a <b>private note</b> as soon as it’s ready. Only your team sees it, and you send the reply from the helpdesk.
        </p>
        <p>
          Want to approve each note first? In Integrations, Helpdesk, untick <b>Add the private note as soon as the investigation finishes</b>. It covers quick answers too.
        </p>
      </>
    ),
  },
  {
    slug: "woocommerce",
    title: "WooCommerce shop",
    summary: "Answer order, product and returns questions from your shop, and add a chat box to it.",
    body: (
      <>
        <p>You install one WordPress plugin. You don’t need a developer, GitHub or an AI key.</p>
        <h2>Connect your shop</h2>
        <PluginSteps />
        <p>
          Your shop needs {PLUGIN.needs} You need an owner or admin role in {N}.
        </p>
        <h2>Check that it works</h2>
        <ol>
          <li>
            In {N}, open <b>Integrations, WooCommerce shop</b>. It shows how many products and pages were read. This can take a few minutes.
          </li>
          <li>
            Click <b>Try it</b>. Your shop opens with the chat box. Ask a question, like a customer would.
          </li>
          <li>Open your inbox, read the suggested answer and approve it. It appears in the chat box.</li>
        </ol>
        <h2>Choose the pages it may use</h2>
        <p>
          In WordPress, open <b>{N}</b>. Tick pages such as shipping, returns and FAQ, then click <b>Save pages</b>. Likely pages are already ticked. Later changes to products and pages are
          sent by themselves.
        </p>
        <h2>How order questions work</h2>
        <ul>
          <li>The customer gives the order number and the email or phone they ordered with. If something is missing, the suggested answer asks for it.</li>
          <li>On WhatsApp, the number they write from counts as their phone.</li>
          <li>{N} reads the status, dates, items, shipping method, tracking and total. It never reads addresses or payment details, and it can’t change anything.</li>
          <li>
            In WordPress, the {N} page lists every lookup from the last 30 days, under <b>Lookups</b>.
          </li>
        </ul>
        <h2>Change the chat box</h2>
        <p>
          In <b>Integrations, WooCommerce shop</b>, set the colour and the first message, show WhatsApp and Telegram buttons, or turn the chat box off.
        </p>
        <h2>If something doesn’t work</h2>
        <dl>
          <dt>WordPress says the file isn’t a valid plugin</dt>
          <dd>Your computer may have unzipped it, which Safari does by default. Download it with another browser and upload the .zip file.</dd>
          <dt>Products and pages don’t arrive</dt>
          <dd>
            WordPress background jobs (WP-Cron) may be off. Ask your web host to turn them on, then click <b>Sync now</b>.
          </dd>
          <dt>It can’t reach your shop</dt>
          <dd>
            A security plugin or firewall may block it. Allow addresses that start with <code>/wp-json/chattaloop/</code>, then click <b>Check now</b>.
          </dd>
          <dt>The chat box doesn’t show</dt>
          <dd>Clear your shop’s page cache, and check that the chat box is on.</dd>
          <dt>It never looks up orders</dt>
          <dd>In Settings, if emails or phone numbers are hidden from messages, orders can’t be checked. Turn that off.</dd>
        </dl>
        <h2>Your privacy policy</h2>
        <p>
          Tell your customers about the chat box. WordPress has a text you can copy: <b>Settings, Privacy, Policy Guide</b>.
        </p>
        <h2>Disconnect</h2>
        <p>
          Click <b>Disconnect</b> in {N} or in WordPress. The chat box goes away and nothing more is read from your shop.
        </p>
      </>
    ),
  },
  {
    slug: "send-to-developer",
    title: "Send the technical steps to your developer",
    summary: "Hand over the GitHub, app code, helper and check steps with one link.",
    body: (
      <>
        <h2>Send the link</h2>
        <ol>
          <li>
            On any “Connect your app” step in Setup, click <b>Send to my developer</b>.
          </li>
          <li>
            Share the link by WhatsApp or email, or click <b>Copy for Slack or anywhere</b>.
          </li>
          <li>Your developer creates an account and sees only the technical steps on their Setup page.</li>
        </ol>
        <ul>
          <li>The link works once, for 7 days. Owners and admins can make one.</li>
          <li>Your developer needs access to your company’s GitHub.</li>
          <li>
            They join your workspace as a <b>Developer</b>: they can read the inbox and work on issues, fixes and Knowledge. They can’t send replies, invite people or change channels.
          </li>
          <li>
            Sent it to the wrong person? If it hasn’t been used, cancel it in <b>Settings, Members</b>.
          </li>
          <li>“An account with this email already exists”: they need to sign up with a different email address.</li>
        </ul>
        <h2>Watch progress</h2>
        <p>
          On Setup, click <b>Share a read-only progress link</b>. Anyone with that link sees which steps are done, without signing in, and nothing else. You can turn it off at any time.
        </p>
        <h2>For the developer</h2>
        <ol>
          <li>
            <Link href="/docs/connect-github">Connect GitHub</Link> and choose the repositories (code folders) the product uses.
          </li>
          <li>
            Save a <Link href="/docs/claude-key">Claude key</Link>, then add the <Link href="/docs/helper-file">helper file</Link>.
          </li>
          <li>
            Wait for the <Link href="/docs/connection-test">connection test</Link>. Then <Link href="/docs/go-deeper">go deeper</Link>: database, fixes and logs.
          </li>
        </ol>
      </>
    ),
  },
  {
    slug: "connect-github",
    title: "Connect GitHub",
    summary: "Install the GitHub App and pick your main app.",
    body: (
      <>
        <p>
          GitHub is where your app’s code is kept. Connecting it lets {N} start jobs there. The connection itself can’t read your code: see{" "}
          <Link href="/docs/github-app">what it can access</Link>.
        </p>
        <h2>Connect</h2>
        <ol>
          <li>
            In Setup, open the <b>GitHub</b> step and click the connect button. GitHub opens.
          </li>
          <li>Choose the account that holds your app’s code. This is often your company’s organization, not your own name.</li>
          <li>
            Choose <b>All repositories</b> (simplest), or only the ones your product uses.
          </li>
          <li>
            Click <b>Install</b>. You come back to Setup.
          </li>
        </ol>
        <h2>Your main app</h2>
        <p>
          The main app is the code that talks to your database. {N} starts investigations there. It picks one for you, and asks “Which one talks to your database?” when it can’t tell. To change it
          later, open the App code step and click <b>Show developer details</b>.
        </p>
        <h2>If you get stuck</h2>
        <dl>
          <dt>The request was sent, but nothing is connected</dt>
          <dd>Your GitHub organization needs an owner to approve it. Ask them to accept the request GitHub sent.</dd>
          <dt>That GitHub account isn’t one you can manage</dt>
          <dd>Ask someone who manages it to do this step, or send it to your developer.</dd>
          <dt>Already connected to another workspace</dt>
          <dd>One GitHub account connects to one workspace. Disconnect it from the other one first.</dd>
          <dt>The link expired</dt>
          <dd>Go back to Setup and click the button again.</dd>
        </dl>
      </>
    ),
  },
  {
    slug: "helper-file",
    title: "Add the helper file",
    summary: "One small file in your GitHub that runs each investigation.",
    body: (
      <>
        <p>
          The helper file tells GitHub how to run {N}’s jobs. It runs only when {N} starts it, and the work happens inside your own GitHub.
        </p>
        <p>
          <b>
            Save a <Link href="/docs/claude-key">Claude key</Link> first.
          </b>{" "}
          The connection test starts as soon as the file appears, and it fails without a key.
        </p>
        <h2>Add it</h2>
        <ol>
          <li>
            In Setup, open the <b>Helper</b> step and click <b>Add the helper file to GitHub</b>. GitHub opens with everything filled in.
          </li>
          <li>
            Click <b>Commit changes</b>, then confirm. (To commit is to save in GitHub.)
          </li>
          <li>Return to Setup. It notices the file by itself within a few seconds.</li>
        </ol>
        <h2>If it isn’t noticed</h2>
        <ul>
          <li>GitHub may have opened a pull request (a change waiting for approval) instead of saving directly. Someone must merge it.</li>
          <li>
            The file must be on the main branch and be named exactly <code>.github/workflows/fixloop.yml</code>.
          </li>
        </ul>
        <h2>Update an old file</h2>
        <ol>
          <li>
            On the Helper step, click <b>Show developer details</b> and copy the file.
          </li>
          <li>
            On GitHub, open <code>.github/workflows/fixloop.yml</code>, click the pencil, replace everything and commit.
          </li>
        </ol>
        <p>
          Only your main app needs the file for answers. Other repositories need it, and a Claude key, only if you want fixes there. Developers: see{" "}
          <Link href="/docs/github-actions">GitHub Actions setup</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "claude-key",
    title: "Give it a Claude key",
    summary: "Claude is the AI that reads your code. Choose how to pay for it.",
    body: (
      <>
        <p>
          Claude is an AI made by Anthropic. Investigations and fixes need a key to use it. Choose one on the <b>Helper</b> step in Setup.
        </p>
        <h2>Your own API key (recommended)</h2>
        <p>An API key is a password for software. You pay Anthropic directly and see the cost in your Anthropic account.</p>
        <ol>
          <li>
            Click <b>Open Anthropic’s key page</b> and sign in or sign up.
          </li>
          <li>
            Click <b>Create Key</b> and copy it.
          </li>
          <li>
            Paste it in Setup and click <b>Save to GitHub</b>.
          </li>
        </ol>
        <h2>{N}’s Claude, for a trial</h2>
        <p>
          Nothing to create, if it’s offered to you. See <Link href="/docs/trial-claude">Trial Claude</Link>.
        </p>
        <h2>Your Claude subscription (advanced)</h2>
        <ol>
          <li>
            On a computer with Claude Code, run <code>claude setup-token</code> and sign in.
          </li>
          <li>Paste the token it prints into Setup and save it. It lasts one year.</li>
        </ol>
        <p>
          Jobs count against the plan limits of whoever made the token. Using a subscription inside a paid product needs Anthropic’s written approval.
        </p>
        <h2>If you save more than one</h2>
        <p>Your API key is used first, then your subscription, then the trial.</p>
        <p>
          Setup saves the key for your main app only. For fixes in other repositories, add it there too, or save it on GitHub as an organization secret.
        </p>
      </>
    ),
  },
  {
    slug: "trial-claude",
    title: "Trial Claude",
    summary: `Use ${N}'s Claude for a limited time, before you create your own key.`,
    body: (
      <>
        <h2>Turn it on</h2>
        <ol>
          <li>
            On the <b>Helper</b> step in Setup, choose <b>Use {N}’s Claude for your trial</b>.
          </li>
          <li>
            Click <b>Use trial Claude</b>.
          </li>
        </ol>
        <p>
          If you don’t see the choice, the trial isn’t available to you. If the button is refused, accept the GitHub permission described in{" "}
          <Link href="/docs/save-keys">Save keys to GitHub</Link>.
        </p>
        <h2>When it ends</h2>
        <ul>
          <li>It stops when its days run out or its usage allowance is used up, whichever comes first. Setup shows the days left.</li>
          <li>It can’t be restarted. Jobs then fail until you save your own key.</li>
          <li>
            Add <Link href="/docs/claude-key">your own key</Link> at any time. It takes over straight away.
          </li>
        </ul>
        <h2>What happens to your data</h2>
        <p>
          During the trial, your code and data go to Claude through {N}’s Anthropic account, not yours. {N} passes the calls on and keeps only usage counts, never the questions or answers.
          With your own key, they go straight from your GitHub to Anthropic.
        </p>
      </>
    ),
  },
  {
    slug: "save-keys",
    title: "Save keys to GitHub",
    summary: "Paste a key in Setup. It is locked in your browser before it leaves.",
    body: (
      <>
        <h2>From Setup</h2>
        <ol>
          <li>
            Paste the key in the box and click <b>Save to GitHub</b>.
          </li>
          <li>
            “Saved in your GitHub” appears. Click <b>Replace</b> if you ever need to change it.
          </li>
        </ol>
        <p>
          Your browser locks the key so that only GitHub can open it. {N} passes on the locked version and can’t read or store the key. Owners, admins and developers can save keys.
        </p>
        <h2>If Setup can’t save it</h2>
        <p>
          Saving needs one extra GitHub permission, called <b>Secrets</b>. GitHub emails the account owner to accept it. Accept it, then reload Setup.
        </p>
        <p>Or add the key on GitHub yourself:</p>
        <ol>
          <li>
            Click <b>Open GitHub’s secret page</b> in Setup.
          </li>
          <li>Copy the name Setup shows, and use exactly that name.</li>
          <li>
            Paste the key as the value and click <b>Add secret</b>.
          </li>
        </ol>
        <p>
          More on how the locking works: <Link href="/docs/security">Security and data</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "connection-test",
    title: "Check everything works",
    summary: "What the connection test checks, and how to run it again.",
    body: (
      <>
        <p>
          The test starts by itself once your main app has both the helper file and a Claude key (or the trial). If you added the key on GitHub&apos;s own page and the
          optional Secrets permission isn&apos;t on, click <b>Test connection</b> instead. It takes 1 to 2 minutes and checks three things:
        </p>
        <ul>
          <li>
            <b>GitHub:</b> the job really runs in your GitHub.
          </li>
          <li>
            <b>Claude:</b> your key works.
          </li>
          <li>
            <b>Database:</b> {N} can read it. This is optional, so the test can pass without one.
          </li>
        </ul>
        <h2>Run it again</h2>
        <ol>
          <li>
            Open <b>Integrations</b> and find your main app under Repositories.
          </li>
          <li>
            Click <b>Test connection</b>. Each check shows ✅ or ⚠️.
          </li>
        </ol>
        <p>
          Run it after you change a key or add a database address on GitHub by hand. If Setup says your database isn’t connected but you did add one, this shows the reason.
        </p>
        <p>
          Something failed? Find the message in <Link href="/docs/connection-errors">Connection test errors</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "go-deeper",
    title: "The Go deeper page",
    summary: "Optional extras once your app is connected: database, fixes and logs.",
    body: (
      <>
        <p>
          Everything here is optional. Open it from the end of Setup, after <Link href="/docs/connect-github">connecting your app</Link>.
        </p>
        <dl>
          <dt>Answers about orders and accounts</dt>
          <dd>
            {N} looks up the customer’s order or payment before it suggests an answer. <Link href="/docs/connect-database">Connect your database</Link>, or{" "}
            <Link href="/docs/connect-supabase">connect Supabase</Link>.
          </dd>
          <dt>Let it open fixes as pull requests</dt>
          <dd>
            {N} can write a bug fix for your developer to review. <Link href="/docs/fix-pull-requests">Turn on fixes</Link>.
          </dd>
          <dt>Read your error logs</dt>
          <dd>
            {N} checks for errors around the time a customer wrote in. <Link href="/docs/log-search">Connect your logs</Link>.
          </dd>
          <dt>More</dt>
          <dd>
            <Link href="/docs/issue-trackers">Send bugs to your tracker</Link>, invite your team, get alerts in a <Link href="/docs/telegram">Telegram group</Link>, or{" "}
            <Link href="/docs/knowledge">teach it more</Link>.
          </dd>
        </dl>
      </>
    ),
  },
  {
    slug: "connect-database",
    title: "Connect your database without SQL",
    summary: "Paste your Postgres address once. A read-only login is made for you.",
    body: (
      <>
        <p>
          This works with Postgres databases that can be reached from the internet, such as Neon. On Supabase, <Link href="/docs/connect-supabase">one click</Link> may be enough. For a
          database inside your own network, see <Link href="/docs/private-database">Private databases</Link>.
        </p>
        <h2>Connect</h2>
        <ol>
          <li>
            In your database host’s dashboard, copy the main (owner) address. It starts with <code>postgresql://</code>.
          </li>
          <li>
            In {N}, open <b>Go deeper</b>. Under “Answers about orders and accounts”, paste it and click <b>Save to GitHub</b>.
          </li>
          <li>
            Click <b>Make the read-only login</b> and wait about a minute.
          </li>
          <li>“Your database is connected” appears, and a connection test starts.</li>
        </ol>
        <h2>What happens to the address</h2>
        <p>
          Your browser locks it, so {N} can’t read it. A job in your own GitHub uses it once to make a login that can read but never change anything. Then {N} deletes the owner address from
          your GitHub, even if the job failed.
        </p>
        <h2>If it didn’t work</h2>
        <dl>
          <dt>The saved URL’s user can’t create logins</dt>
          <dd>You pasted an address with limited rights. Use the database owner’s address.</dd>
          <dt>It can’t reach the database</dt>
          <dd>Check that your host allows connections from the internet. If it must stay private, see Private databases.</dd>
          <dt>The helper file is too old</dt>
          <dd>
            <Link href="/docs/helper-file">Update the helper file</Link>, then paste the address again.
          </dd>
        </dl>
        <h2>For developers</h2>
        <ul>
          <li>
            The login is named <code>chattaloop_readonly_…</code>. It has <code>SELECT</code> on the <code>public</code> schema only, a 30-second query limit and at most 5 connections.
          </li>
          <li>
            Keep any ending on the address, like <code>?sslmode=require</code>.
          </li>
          <li>
            Running it again makes a new login and leaves the old one. Remove the old one as the owner:
            <Code>{DROP_ROLE_SQL}</Code>
          </li>
          <li>
            Prefer to do it yourself? Use <Link href="/docs/read-only-postgres">the SQL way</Link>.
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: "connect-supabase",
    title: "Connect Supabase in one click",
    summary: "Sign in to Supabase, pick your project, done.",
    body: (
      <>
        <ol>
          <li>
            Open <b>Go deeper</b>. Under “On Supabase?”, click <b>Connect Supabase</b>.
          </li>
          <li>Sign in to Supabase and approve.</li>
          <li>
            Next to your project, click <b>Use this one</b>.
          </li>
          <li>“Your database is connected” appears, and a connection test starts.</li>
        </ol>
        <p>
          No button? It isn’t available to you, or the GitHub permission in <Link href="/docs/save-keys">Save keys to GitHub</Link> is missing. You can also{" "}
          <Link href="/docs/connect-database">paste the address once</Link>.
        </p>
        <h2>What {N} keeps</h2>
        <p>
          {N} makes a login that can only read and saves its address, locked, in your GitHub. The address is on our server only while that happens and is never stored. Your Supabase sign-in is
          kept encrypted for at most 20 minutes, then deleted.
        </p>
        <h2>If it didn’t work</h2>
        <dl>
          <dt>Supabase didn’t connect, or the sign-in has ended</dt>
          <dd>
            Click <b>Connect Supabase</b> again and pick the project within 20 minutes.
          </dd>
          <dt>Supabase refused to create the read-only login</dt>
          <dd>Sign in with an account that manages the project, or paste the address once instead.</dd>
          <dt>Connected, but answers say a table is empty</dt>
          <dd>
            Supabase’s row-level security (rules about who sees which rows) may be hiding rows from the new login. {N} asks for the login to be allowed past those rules (it stays
            read-only); if the project doesn&apos;t allow that, your developer can add a read rule for each table. The login’s name is on the Go deeper page or in Supabase’s list of
            database roles.
            <Code>{RLS_SQL}</Code>
          </dd>
        </dl>
      </>
    ),
  },
  {
    slug: "fix-pull-requests",
    title: "Let it suggest bug fixes",
    summary: "Allow pull requests, then create a fix from an issue.",
    body: (
      <>
        <p>
          A pull request is a suggested code change that your developer reviews. {N} never merges one (puts it into your app).
        </p>
        <h2>Turn it on, once per repository</h2>
        <ol>
          <li>
            Open <b>Go deeper</b>. Under “Let it open fixes as pull requests”, open the Actions settings link.
          </li>
          <li>Scroll to “Workflow permissions”.</li>
          <li>
            Tick <b>Allow GitHub Actions to create and approve pull requests</b> and click <b>Save</b>.
          </li>
        </ol>
        <p>Greyed out? An owner of your GitHub organization must allow it in the organization’s Actions settings first.</p>
        <h2>Create a fix</h2>
        <ol>
          <li>
            Open the issue and click <b>Create fix</b>.
          </li>
          <li>
            Check the repository, add notes if useful, and click <b>Start fix</b>.
          </li>
          <li>The pull request link appears on the issue. Your developer reviews and merges it.</li>
        </ol>
        <h2>For developers</h2>
        <ul>
          <li>
            Set <code>install</code> and <code>test</code> in <Link href="/docs/github-actions">.fixloop.yml</Link>, so each fix is tested. Without passing tests, the pull request opens as a
            draft.
          </li>
          <li>Each repository where you want fixes needs the helper file and a Claude key.</li>
          <li>Your own checks don’t start by themselves on these pull requests. A maintainer clicks “Approve workflows to run”.</li>
        </ul>
      </>
    ),
  },
  {
    slug: "log-search",
    title: "Connect your error logs",
    summary: "Let investigations search Sentry, Datadog, Grafana Loki or CloudWatch.",
    body: (
      <>
        <p>Logs are records of what your app did and what went wrong. This needs a key, and a few lines from your developer.</p>
        <h2>1. Save a read-only key</h2>
        <p>
          Open <b>Go deeper</b>. Under “Read your error logs”, pick your tool, paste the key and click <b>Save to GitHub</b>.
        </p>
        <ul>
          <li>
            Sentry: an auth token with <code>event:read</code> and <code>project:read</code>.
          </li>
          <li>
            Datadog: an API key, and an application key with <code>logs_read_data</code>.
          </li>
          <li>
            Grafana Loki: a token with <code>logs:read</code>. On Grafana Cloud, save it as <code>user-id:token</code>.
          </li>
          <li>
            CloudWatch isn’t on this page. Add <code>FIXLOOP_AWS_ACCESS_KEY_ID</code> and <code>FIXLOOP_AWS_SECRET_ACCESS_KEY</code> on GitHub’s secret page, for an IAM user allowed only{" "}
            <code>logs:FilterLogEvents</code> on your log groups.
          </li>
        </ul>
        <h2>2. Say what to search (developer)</h2>
        <p>
          Add the tools you use to <code>.fixloop.yml</code> at the top of your main app’s repository:
        </p>
        <Code>{`logs:
  lookback_hours: 24          # never searches further back (max 168)
  sentry: { org: acme, projects: [api] }
  datadog: { site: datadoghq.com, query: "service:api" }
  cloudwatch: { region: eu-west-1, log_groups: [/aws/lambda/api] }
  loki: { url: "https://logs-prod-012.grafana.net", selector: '{app="api"}' }`}</Code>
        <p>
          If your helper file doesn’t mention <code>log-secrets</code>, <Link href="/docs/helper-file">update it</Link>.
        </p>
        <h2>What {N} receives</h2>
        <p>
          The search text and the number of results. Log lines are included only when they are quoted as evidence, with secrets masked. Fix jobs never get log keys.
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
            Open <b>Integrations, Issue tracker</b> and connect yours:
            <ul>
              <li>Linear: a personal API key and the team.</li>
              <li>
                Jira Cloud: site (<code>acme.atlassian.net</code>), email, API token and project key.
              </li>
              <li>GitHub Issues: pick a connected repository. The GitHub App needs the Issues (read and write) permission.</li>
            </ul>
          </li>
          <li>
            On an issue, click <b>Create in Linear</b> (or Jira, GitHub Issues). The ticket gets the summary, the findings and a link back.
          </li>
        </ol>
        <p>When the fix is deployed, {N} comments on the ticket.</p>
      </>
    ),
  },
  {
    slug: "connection-errors",
    title: "Connection test errors",
    summary: "Each message the connection test can show, and what to do.",
    body: (
      <>
        <p>
          Find your message below. After fixing it, run the <Link href="/docs/connection-test">test</Link> again. Stuck?{" "}
          <Link href="/docs/send-to-developer">Send it to your developer</Link>.
        </p>
        <h2>GitHub</h2>
        <dl>
          <dt>GitHub didn’t start the helper</dt>
          <dd>
            The helper file is missing from your main branch. <Link href="/docs/helper-file">Add it</Link>, or merge the pull request that adds it.
          </dd>
          <dt>GitHub didn’t let us start the helper</dt>
          <dd>A permission is waiting for approval. Open the app’s settings on GitHub, accept the request, then try again.</dd>
          <dt>GitHub refused to start the helper</dt>
          <dd>
            The helper file is old or was edited. <Link href="/docs/helper-file">Replace it with the current one</Link>.
          </dd>
          <dt>We couldn’t reach GitHub</dt>
          <dd>GitHub had a short problem. Try again in a minute.</dd>
          <dt>GitHub was disconnected</dt>
          <dd>
            The app was removed from your GitHub. <Link href="/docs/connect-github">Connect it again</Link>.
          </dd>
          <dt>Paused on your GitHub account</dt>
          <dd>Someone suspended the app. On GitHub, open the app’s settings and unsuspend it.</dd>
        </dl>
        <h2>The helper</h2>
        <dl>
          <dt>The helper never started</dt>
          <dd>
            Nothing happened for 10 minutes. On GitHub, open your repository’s <b>Actions</b> tab. Actions may be turned off or busy, or the helper file may have a typing mistake.
          </dd>
          <dt>The helper stopped early</dt>
          <dd>
            Usually the Claude key isn’t saved. <Link href="/docs/claude-key">Save one</Link>. If it is saved, your developer should check that the file still has <code>id-token: write</code>.
          </dd>
          <dt>It ran too long</dt>
          <dd>Try again.</dd>
          <dt>The helper refused its settings</dt>
          <dd>
            Your developer should check <code>.fixloop.yml</code> and the helper file. The run’s log on GitHub names the wrong setting.
          </dd>
          <dt>{N} could not verify the run</dt>
          <dd>
            The file must be named exactly <code>fixloop.yml</code> and be unchanged. <Link href="/docs/helper-file">Replace it with the current one</Link>.
          </dd>
          <dt>Unexpected error in the Action</dt>
          <dd>Try again. If it repeats, send us the job’s ID and the run’s log.</dd>
          <dt>Cancelled</dt>
          <dd>Someone on your team stopped the test. Run it again.</dd>
        </dl>
        <h2>Claude</h2>
        <dl>
          <dt>Your Claude key didn’t work</dt>
          <dd>
            The key may be deleted, mistyped or expired, or your <Link href="/docs/trial-claude">trial</Link> has ended. <Link href="/docs/claude-key">Save a new key</Link>. First look at
            the developer details: if they mention a usage limit, the key is fine and you only need to wait or add credit.
          </dd>
          <dt>Claude had a problem</dt>
          <dd>Claude was busy, or you reached a usage limit. Try again later, or check your Anthropic account’s credit.</dd>
        </dl>
        <h2>Database</h2>
        <dl>
          <dt>We couldn’t read your database, or “Could not connect”</dt>
          <dd>
            <ul>
              <li>Your database must accept connections from the internet. If it can’t, see Private databases.</li>
              <li>On Supabase, use the connection pooler address, not the direct one.</li>
              <li>
                The address may need <code>?sslmode=require</code> at the end.
              </li>
              <li>The login needs permission to read your tables.</li>
            </ul>
            The simplest fix is often to <Link href="/docs/connect-database">connect it again</Link>. Developers: <Link href="/docs/private-database">Private databases</Link>.
          </dd>
        </dl>
      </>
    ),
  },
  {
    slug: "troubleshooting",
    title: "Troubleshooting",
    summary: "Problems with messages, answers, investigations and fixes.",
    body: (
      <>
        <p>
          Setup or test problem? See <Link href="/docs/connection-errors">Connection test errors</Link>. Failed jobs also show advice on the <b>Jobs</b> page.
        </p>
        <h2>Messages and answers</h2>
        <dl>
          <dt>Telegram group messages don’t arrive</dt>
          <dd>
            With your own bot, send <code>/setprivacy</code> to @BotFather and choose Disable. In groups, only messages that look like a support request open an issue. If you changed the bot’s
            token, disconnect the bot and connect it again.
          </dd>
          <dt>Slack messages don’t arrive</dt>
          <dd>
            Invite the bot to the channel with <code>/invite</code>.
          </dd>
          <dt>I can’t reply on WhatsApp</dt>
          <dd>WhatsApp allows replies only for 24 hours after the customer’s last message. They need to write again.</dd>
          <dt>The suggested answer doesn’t know something</dt>
          <dd>
            <Link href="/docs/knowledge">Add it to Knowledge</Link>, in a short article of its own.
          </dd>
        </dl>
        <h2>Investigations</h2>
        <dl>
          <dt>The agent ran out of time, or hit its step limit or budget limit</dt>
          <dd>Retry with notes that say where to look, such as the page, feature or table.</dd>
          <dt>The agent’s answer was malformed</dt>
          <dd>Retry. If it repeats, send us the job’s ID.</dd>
        </dl>
        <h2>Fixes</h2>
        <dl>
          <dt>We couldn’t open the pull request</dt>
          <dd>
            GitHub doesn’t allow it yet. <Link href="/docs/fix-pull-requests">Turn on fixes</Link>, then retry.
          </dd>
          <dt>The change touched protected files</dt>
          <dd>No pull request was opened. Retry with notes that keep the change to application code.</dd>
          <dt>Could not push the branch</dt>
          <dd>
            The fix job needs <code>contents: write</code>, and your branch rules must allow new <code>fixloop/…</code> branches.
          </dd>
          <dt>Checks don’t run on the fix</dt>
          <dd>This is expected. A maintainer clicks “Approve workflows to run” on the pull request.</dd>
        </dl>
      </>
    ),
  },
  {
    slug: "faq",
    title: "FAQ",
    summary: "Short answers to common questions.",
    body: (
      <>
        <h2>Do I need a developer?</h2>
        <p>
          Not to start answering customers. You need one, or access to your company’s GitHub, to connect your app. <Link href="/docs/send-to-developer">Send them a link</Link>.
        </p>
        <h2>Will it message my customers without asking me?</h2>
        <p>
          Answers go to customers only after a person approves them. Only two short messages are automatic: a hello when someone opens your WhatsApp or Telegram link, and “we got your message”, which you can turn off in Settings.
        </p>
        <h2>Where can customers message us?</h2>
        <p>
          WhatsApp, Telegram, Slack, Zendesk, Intercom, Freshdesk, HubSpot and a chat box on your <Link href="/docs/woocommerce">WooCommerce shop</Link>.
        </p>
        <h2>Who pays for the AI?</h2>
        <p>
          Quick answers, sorting of new messages and the setup helper run on {N}’s Claude. Investigations and fixes run on <Link href="/docs/claude-key">your own Claude key</Link>, which you
          pay Anthropic for, or on <Link href="/docs/trial-claude">trial Claude</Link> while it lasts.
        </p>
        <h2>Does it work with MySQL or MongoDB?</h2>
        <p>Not yet. Only Postgres databases, which includes Supabase and Neon.</p>
        <h2>We have several repositories. Can one fix span them?</h2>
        <p>
          Yes, if you group them as one product and give the job access to all of them. Your developer can set this up on the <b>Systems</b> page and with the{" "}
          <Link href="/docs/command-line">command line</Link>. Otherwise each fix is for one repository.
        </p>
        <h2>How long does a job take?</h2>
        <p>GitHub may need a few minutes to start, then the work takes a few more. Investigations stop at 20 minutes and fixes at 30.</p>
        <h2>Does it check who the customer is?</h2>
        <p>
          For WooCommerce orders, yes: the order number and the email or phone must match. Otherwise no. It warns you on the suggested answer when it couldn’t confirm who is asking. Decide before you send account details.
        </p>
        <h2>Can a customer’s message make the AI do something harmful?</h2>
        <p>Messages can’t give it new tools, run commands or skip your approval. The worst case is a wrong suggestion, so read each one before approving.</p>
        <h2>Can I see exactly what runs in my GitHub?</h2>
        <p>Yes. The code is open source, and your helper file is fixed to one exact version of it.</p>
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
          <li><b>Support messages</b>: yes. {N} is your inbox. It sorts new messages and writes quick answers with {N}&apos;s own Claude key.</li>
          <li><b>Your Knowledge</b>: yes. It is used to write answers.</li>
          <li><b>Keys for your channels, helpdesk and issue tracker</b> (such as a Telegram bot token): yes, stored encrypted.</li>
          <li><b>Diagnosis, draft reply, evidence summary</b>: yes, size-limited.</li>
          <li><b>SQL text and row counts</b>: yes. <b>Rows</b>: no, unless you set <code>share_query_results: true</code>.</li>
          <li><b>Code changes</b>: file names, line counts and the PR link only.</li>
          <li><b>Your WooCommerce shop</b>, if connected: products, the pages you choose, and one order at a time, only when the customer gives details that match it. Never addresses or payment details.</li>
        </ul>
        <h2>What {N} never sees</h2>
        <ul>
          <li><b>Your source code</b>: it is read only inside your own GitHub. The GitHub App has no code access. The one exception is <a href="#trial">trial Claude</a>, below.</li>
          <li><b>Your database password and your Claude token or Anthropic key</b>: they stay in your GitHub secrets. With Connect Supabase, the new read-only address passes through our server once and isn&apos;t stored.</li>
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
        <h2 id="trial">Trial Claude</h2>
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
          <li>Answers go to customers only after a person approves them. Only two short messages are automatic: a hello when someone opens your WhatsApp or Telegram link, and &quot;we got your message&quot;, which you can turn off. On helpdesks, suggestions can be added as private notes without approval; customers don&apos;t see those. Fixes start only when a person clicks. PRs are never merged by {N}.</li>
          <li>Text from end users, your code and your data is treated as data: it can&apos;t change the agent&apos;s tools, permissions or the approval step.</li>
        </ul>
        <h2>Your data</h2>
        <p>Owners can delete the workspace in Settings: every conversation, job, draft and log entry is deleted, your own Telegram bot is disconnected and the GitHub App is uninstalled. PRs already opened stay in your repos.</p>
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
          <li>Your database URL, your Anthropic API key (or Claude token) and any hub token. They are GitHub secrets, and {N} can&apos;t read them. With <Link href="/docs/connect-supabase">Connect Supabase</Link>, the new read-only address passes through our server once and isn&apos;t stored.</li>
          <li>Query result rows, unless you turn on <code>share_query_results</code>.</li>
        </ul>
        <h2>Stored by {N}</h2>
        <ul>
          <li>Support messages from your connected channels and helpdesk, with card numbers (and, if you choose, emails and phone numbers) masked before they are saved.</li>
          <li>Issues: summary, status, timings, links to pull requests.</li>
          <li>What jobs send back: diagnosis, draft reply, facts with evidence references, SQL text and row counts, changed file names. All size-limited and scanned for secrets.</li>
          <li>Your clients, people directory, playbooks and Knowledge, including text read from your website and files.</li>
          <li>Keys for your channels, helpdesk and issue tracker, encrypted.</li>
          <li>From a connected <Link href="/docs/woocommerce">WooCommerce shop</Link>: products and chosen pages, kept in Knowledge. Order details are kept only as part of the suggested answer.</li>
          <li>The audit log: who changed what, and when. Never message text or secrets.</li>
        </ul>
        <h2>Seen by Anthropic</h2>
        <ul>
          <li><b>Investigations and fixes</b> run on your own Anthropic API key in your runner: the prompt, the code it reads and the query results go from your runner to Anthropic under your own account and terms. On <Link href="/docs/trial-claude">trial Claude</Link>, they go through {N}&apos;s server and Anthropic account instead; only usage counts are kept.</li>
          <li><b>Triage</b> (category, severity, one-line summary) uses {N}&apos;s key and sees the message text only, after masking.</li>
          <li><b>Quick answers</b> use {N}&apos;s key and see the recent conversation, matching Knowledge articles, your company name and your style notes. With a WooCommerce shop, they also see the order or products looked up for that question.</li>
          <li><b>The setup helper</b> uses {N}&apos;s key and sees your question and which setup steps are done.</li>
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
          Your own GitHub Actions runner, inside a workflow you commit. It checks out your code, runs the open-source {N} Action with <b>your</b> Anthropic API key (or Claude subscription token, or <Link href="/docs/trial-claude">trial Claude</Link>), and sends back only the result (diagnosis, draft reply, file names, the PR link). See <Link href="/docs/security">Security and data</Link>.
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
          Copy the file from <b>Setup → Helper → Show developer details</b> (it has your API URL and the pinned Action filled in) to <code>.github/workflows/fixloop.yml</code> on the <b>default branch</b> of each enabled repo. The name must be exactly that. It runs only when {N} starts it (<code>workflow_dispatch</code>), never on push or pull requests.
        </p>
        <p>What it asks for: the investigate job gets <code>contents: read</code>; the fix job gets <code>contents: write</code> and <code>pull-requests: write</code>; both get <code>id-token: write</code> (the job proves who it is with GitHub OIDC, so no {N} secret is stored in your repo).</p>
        <h2>2. Add secrets</h2>
        <p>Settings → Secrets and variables → Actions:</p>
        <ul>
          <li>
            <code>ANTHROPIC_API_KEY</code>: your key. An organization secret covers every repo. Or use <code>CLAUDE_CODE_OAUTH_TOKEN</code>, a <Link href="/docs/claude-key">Claude subscription token</Link>. {N} never sees either.
          </li>
          <li>
            <code>FIXLOOP_DATABASE_URL</code>: in the <b>main app&apos;s repo only</b>. A <Link href="/docs/read-only-postgres">read-only user</Link>, with SSL (e.g. <code>?sslmode=require</code>).
          </li>
        </ul>
        <h2>3. Allow fix PRs</h2>
        <p>
          Settings → Actions → General → enable <b>Allow GitHub Actions to create and approve pull requests</b>. Without it, fixes fail with “We couldn&apos;t open the pull request”.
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
        <p>
          Most people don&apos;t need this page: <Link href="/docs/connect-database">connect without SQL</Link> instead. Use it when you want full control over the login.
        </p>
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
          After saving the secret, <Link href="/docs/connection-test">run the connection test</Link>.
        </p>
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
          <li>Set the repository variable <code>FIXLOOP_RUNS_ON</code> to <code>[&quot;self-hosted&quot;,&quot;fixloop&quot;]</code>, or use the <code>runner</code> command of the <Link href="/docs/command-line">command line</Link>.</li>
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
          <li><Link href="/docs/connection-test">Run the connection test</Link>.</li>
        </ol>
        <p>
          Still use a <Link href="/docs/read-only-postgres">read-only database user</Link>. The connector logs each query (text and row count, never rows) to its output, refuses anything but one plain <code>SELECT</code>, allows 120 requests a minute by default, and requests can only narrow its limits.
        </p>
      </>
    ),
  },
  {
    slug: "command-line",
    title: "Set up from the command line",
    summary: "For developers who prefer a terminal to the Setup page.",
    body: (
      <>
        <h2>You need</h2>
        <ul>
          <li>Node.js 20 or newer, and pnpm.</li>
          <li>
            The GitHub CLI, signed in with <code>gh auth login</code>.
          </li>
          <li>
            Your API address: the <code>api-url</code> value in the helper file (Setup, Helper, <b>Show developer details</b>).
          </li>
        </ul>
        <h2>Run it</h2>
        <Code>{CLI_INSTALL}</Code>
        <p>
          It opens your browser to sign in, then walks through each step and skips what is done. Keys go from your computer straight to GitHub; {N} never receives them.
        </p>
        <h2>Useful commands</h2>
        <p>
          Replace <code>init</code> with any of these:
        </p>
        <ul>
          <li>
            <code>status</code>: what is set up and what is left.
          </li>
          <li>
            <code>workflow</code>: add the helper file by pull request and allow fix pull requests. <code>--direct</code> commits it instead.
          </li>
          <li>
            <code>claude</code>: save the Claude key.
          </li>
          <li>
            <code>database</code>: create the read-only Postgres user and save its address.
          </li>
          <li>
            <code>logs --source sentry</code>: save log keys (also <code>datadog</code>, <code>cloudwatch</code>, <code>loki</code>).
          </li>
          <li>
            <code>runner --labels self-hosted,fixloop</code>: run jobs on your own machines. <code>--github</code> switches back.
          </li>
          <li>
            <code>system</code>, <code>hub-app</code>: treat several repositories as one product, and let one job read them all.
          </li>
          <li>
            <code>test</code>: run the connection test.
          </li>
        </ul>
        <p>
          <code>--help</code> lists everything.
        </p>
      </>
    ),
  },
];

/** DOCS in sections. A page missing from GROUPS still shows, last and without a heading. */
export const DOC_SECTIONS: Array<{ title: string | null; docs: DocPage[] }> = [
  ...GROUPS.map((g) => ({ title: g.title, docs: DOCS.filter((d) => g.slugs.includes(d.slug)) })),
  { title: null, docs: DOCS.filter((d) => !GROUPS.some((g) => g.slugs.includes(d.slug))) },
].filter((s) => s.docs.length > 0);
