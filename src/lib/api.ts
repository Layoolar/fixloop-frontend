// Thin client for fixloop-api. Requests go through the Next.js /api rewrite, so the session
// cookie is same-origin. Errors carry the API's {error: {code, message}}.

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly body?: unknown,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: init.method ?? "GET",
      headers: init.body === undefined ? undefined : { "content-type": "application/json" },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection.", 0, "network");
  }
  const data = (await res.json().catch(() => null)) as ({ error?: { code?: string; message?: string } } & Record<string, unknown>) | null;
  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined" && !window.location.pathname.startsWith("/login") && !window.location.pathname.startsWith("/signup")) {
      // A full page load on purpose: drop all client state when the session is gone.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    }
    throw new ApiError(data?.error?.message ?? `Request failed (${res.status})`, res.status, data?.error?.code ?? "error", data);
  }
  return data as T;
}

export const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

// ---- Response shapes used by the pages ----

export type IssueStatus = "open" | "investigating" | "awaiting_approval" | "replied" | "fix_in_progress" | "pr_opened" | "resolved" | "closed";

export type Role = "owner" | "admin" | "agent" | "developer" | "viewer";
export type Capability = "settings" | "members" | "integrations" | "repos" | "systems" | "reply" | "triage" | "investigate" | "fix" | "directory" | "knowledge" | "audit";
export const ROLE_LABEL: Record<Role, string> = { owner: "Owner", admin: "Admin", agent: "Support agent", developer: "Developer", viewer: "Viewer" };
export const ROLE_HINT: Record<Role, string> = {
  owner: "Everything, including adding owners and deleting the workspace",
  admin: "Everything except adding owners and deleting the workspace",
  agent: "Replies, issues, investigations, clients and people, knowledge",
  developer: "Issues, investigations, fixes, repositories, systems, knowledge",
  viewer: "Can look, can't change anything",
};
/** Whether the signed-in member's role allows this. The API checks it too. */
export const can = (me: Me | null | undefined, cap: Capability) => !!me?.can?.includes(cap);

export interface Me {
  user: { id: string; email: string; name: string | null };
  role: Role;
  can: Capability[];
  workspace: { id: string; name: string; autoInvestigate: boolean };
  /** Staff of the product (the internal setup funnel page). */
  staff?: boolean;
}

export interface IssueListItem {
  id: string;
  status: IssueStatus;
  category: string | null;
  severity: string | null;
  summary: string | null;
  triageStatus: string;
  endUserName: string | null;
  chatType: "private" | "group";
  chatTitle: string | null;
  clientName: string | null;
  source: string;
  lastMessage: { text: string; direction: string; senderName: string | null } | null;
  pendingDrafts: number;
  /** This issue and the reports that joined it. */
  reporters: number;
  duplicateOfId: string | null;
  fixedAt: string | null;
  updatedAt: string;
}

export interface Task {
  id: string;
  type: "investigate" | "fix" | "connection_test";
  state: "created" | "dispatched" | "running" | "completed" | "failed" | "cancelled" | "expired";
  repository?: string;
  result: unknown;
  failureCategory: string | null;
  failureSummary: string | null;
  failureHelp: FailureHelp | null;
  issueId?: string | null;
  issueSummary?: string | null;
  runUrl?: string | null;
  pr: { number: number; url: string; branch: string; status: "open" | "closed" | "merged" | "not_created" } | null;
  /** Every PR of a fix, in merge order. A fix across several repos has more than one. */
  changeSet?: ChangeSet | null;
  createdAt: string;
  finishedAt: string | null;
}

export interface ChangeSet {
  pullRequests: Array<{ repository: string; number: number; url: string; branch: string; mergeOrder: number; status: "open" | "closed" | "merged" | "not_created"; mergedAt?: string | null; deployedAt?: string | null }>;
  merged: number;
  total: number;
}

export interface FailureHelp {
  /** What happened, in one plain sentence. */
  title: string;
  /** Why, in one plain sentence. */
  why?: string;
  action?: SetupAction;
  /** Developer details. */
  fix: string;
  copy?: string;
}

/** The one button shown with a setup step or a problem (Easy-Setup-Plan §4.4). */
export type SetupAction =
  | "connect_channel"
  | "add_knowledge"
  | "test_message"
  | "install_github"
  | "choose_home"
  | "run_test"
  | "add_helper_file"
  | "add_claude_key"
  | "add_database"
  | "retry"
  | "open_run"
  | "open_app_settings"
  | "open_actions_settings"
  | "reconnect_github"
  | "send_to_developer";

export interface SetupStep {
  /** "telegram" is the channel step (any channel counts). */
  key: "telegram" | "knowledge" | "try_it" | "github" | "repositories" | "workflow" | "connection_test";
  /** 1 = start answering (no GitHub), 2 = connect your app. */
  level: 1 | 2;
  state: "done" | "todo" | "action_needed";
  /** Where things stand, in plain words. */
  detail: string;
  /** Why it isn't done, in one plain sentence (problems only). */
  why?: string;
  action?: SetupAction;
  /** Developer details. */
  fix?: string;
  copy?: string;
  /** Repos to choose between for the main app. */
  candidates?: string[];
}

export interface SetupStatus {
  steps: SetupStep[];
  complete: boolean;
  /** Level 1 is done: customers can reach them and answers come from Knowledge. */
  live: boolean;
  /** A WooCommerce shop is connected, so order questions are answered without connecting an app. */
  shop: boolean;
}

export interface SiteImport {
  url: string | null;
  status: "idle" | "crawling" | "done" | "failed";
  crawledAt: string | null;
  pages: number | null;
  error: string | null;
}

export interface ActivityEvent {
  action: string;
  actorType: string;
  targetType: string | null;
  targetId: string | null;
  createdAt: string;
  metadata: Record<string, unknown> | null;
}

export interface Overview {
  issues: Partial<Record<IssueStatus, number>>;
  jobs: { running: number; failedLast7Days: number };
  prsOpen: number;
  setupComplete: boolean;
  activity: ActivityEvent[];
}

export interface TelegramBot {
  id: string;
  /** own: the workspace's bot from BotFather. shared: the Fixloop bot. */
  kind: "own" | "shared";
  botUsername: string;
  status: string;
  createdAt: string;
  /** Shared bot: the link customers open to start a private chat. */
  startLink: string | null;
}

export interface GroupLink {
  url: string;
  command: string;
  expiresAt: string;
}

export interface Integrations {
  telegram: TelegramBot[];
  /** Set when this server offers the Fixloop bot. */
  sharedBot: { username: string } | null;
  github: Array<{ id: string; accountLogin: string; accountType: string; status: string; createdAt: string }>;
  /** Your own Telegram account, linked so you can approve from the team group. */
  me: { linked: boolean; username?: string | null; displayName?: string | null };
}

export interface TelegramMeLink {
  link: string;
  command: string;
  botUsername: string;
  expiresAt: string;
}

export interface ReposResponse {
  repositories: Array<Repo & { helperFileUrl: string | null }>;
  /** Repos that look equally likely to be the main app (empty when it's clear). */
  homeCandidates: string[];
  workflowFile: string;
  workflowTemplate: string;
}

export interface WorkspaceInfo {
  workspace: {
    id: string;
    name: string;
    autoInvestigate: boolean;
    clientScopeHint: string | null;
    identityLookupHint: string | null;
    ackEnabled: boolean;
    ackText: string | null;
    defaultAckText: string;
    deploySignal: "merge" | "deployment" | "release";
    deployEnvironment: string;
    fixedNoticeText: string | null;
    defaultFixedNoticeText: string;
    weeklySummary: boolean;
    slaMinutes: number | null;
    styleNotes: string | null;
    retentionDays: number | null;
    piiRedactCards: boolean;
    piiRedactContacts: boolean;
  };
  members: Array<{ id: string; email: string; name: string | null; role: Role; telegramLinked: boolean }>;
}

export interface FixResult {
  status: "pr_opened" | "no_change" | "scope_violation" | "tests_failed" | "failed";
  summary: string;
  files_changed: { path: string; additions: number; deletions: number }[];
  tests: { status: "passed" | "failed" | "not_run" | "timed_out" | "not_configured"; command: string | null; output_excerpt: string | null };
  pr: { number: number; url: string; branch: string; draft: boolean } | null;
  violations?: string[];
  /** Changed files that define an API shape other services rely on. */
  contract_changes?: string[];
}

export interface Draft {
  id: string;
  taskId: string | null;
  /** fixed_notice: "it's fixed", sent to each reporter once the fix is live. */
  kind: "reply" | "fixed_notice";
  /** The team changed what the agent wrote. */
  edited: boolean;
  /** "investigation" (in GitHub), "quick" (from Knowledge) or null (a person). */
  origin: "investigation" | "quick" | null;
  /** For the team only, never sent. */
  teamNote: string | null;
  body: string;
  status: "draft" | "approved" | "sent" | "discarded" | "send_failed";
  sendError: string | null;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** The reply held until a support agent confirms who the reporter is. */
  ifVerified: { body: string } | null;
  /** Who the investigation thinks the reporter is (the held reply is for the first one). */
  identityCandidates: IdentityCandidate[];
}

export interface IdentityCandidate {
  customer_ref: string;
  name: string | null;
  reason: string;
}

export interface Investigation {
  status: string;
  diagnosis: string;
  facts: Array<{ statement: string; evidence: Array<{ type: "sql" | "code" | "log"; ref: string }> }>;
  hypotheses: string[];
  draft_reply: string;
  confidence: number;
  suggested_next_step: string;
  suggested_fix_repo: string | null;
  identity_verified: boolean;
  queries: Array<{ id: string; sql: string; row_count: number; duration_ms: number; error?: string | null }>;
  log_queries?: Array<{ id: string; source: string; query: string; count: number; duration_ms: number; error?: string | null }>;
  files_examined: string[];
}

export interface IssueDetail {
  issue: {
    id: string;
    status: IssueStatus;
    category: string | null;
    severity: string | null;
    summary: string | null;
    triage: Record<string, unknown> | null;
    triageStatus: string;
    suggestedRepoId: string | null;
    targetRepoId: string | null;
    systemId?: string | null;
    duplicateOf: { id: string; summary: string | null; status: IssueStatus } | null;
    duplicates: Array<{ id: string; summary: string | null; status: IssueStatus; from: string | null; createdAt: string }>;
    reporters: number;
    firstReplyAt: string | null;
    resolvedAt: string | null;
    fixedAt: string | null;
    ticket: { kind: "linear" | "jira" | "github"; ref: string; url: string } | null;
    createdAt: string;
  };
  conversation: {
    id: string;
    source: string;
    chatType: "private" | "group";
    title: string | null;
    audience: "customer" | "internal";
    client: { id: string; name: string } | null;
    endUserName: string | null;
    bot: string | null;
    botActive: boolean;
    /** Helpdesk ticket: approving posts a private note; the team replies from the helpdesk. */
    noteOnly?: boolean;
    /** WhatsApp listen-only: replies go out from another channel. */
    listenOnly?: boolean;
    /** WhatsApp: free-form replies only until 24 hours after the customer's last message. */
    replyWindowEndsAt?: string | null;
    messages: Array<{ id: string; direction: "inbound" | "outbound"; text: string; sentAt: string; senderName: string | null; senderRef: string | null }>;
  };
  trust: { level: TrustLevel; client: { name: string; ref: string | null } | null; customerRef: string | null; sharing: string };
  people: Contact[];
  tasks: Task[];
  drafts: Draft[];
  timeline: Array<{ action: string; actorType: string; createdAt: string }>;
}

export type TrustLevel = "internal" | "client_staff" | "verified_customer" | "unverified";
export type ContactRole = "unknown" | "end_customer" | "client_staff" | "internal";

export interface Client {
  id: string;
  name: string;
  externalRef: string | null;
  /** Instant acknowledgement in this client's chats; null follows the workspace. */
  ackEnabled: boolean | null;
  chats?: number;
  people?: number;
}

export interface Contact {
  id: string;
  ref: string;
  name: string | null;
  username: string | null;
  role: ContactRole;
  client: { id: string; name: string } | null;
  customerRef: string | null;
  verified: boolean;
  verifiedAt: string | null;
  notes: string | null;
}

export interface ChatSummary {
  id: string;
  source?: string;
  chatType: "private" | "group";
  title: string | null;
  audience: "customer" | "internal";
  client: { id: string; name: string } | null;
  openIssues: number;
  lastMessageAt: string;
}

export interface Repo {
  id: string;
  fullName: string;
  defaultBranch: string;
  description: string | null;
  /** Who wrote the description: GitHub, the connection test ("runner") or a person. */
  descriptionSource?: "github" | "runner" | "user" | null;
  language?: string | null;
  isInvestigationHome: boolean;
  enabled: boolean;
  workflowStatus: "unknown" | "missing" | "present";
  lastCheckedAt: string | null;
  systemId?: string | null;
}

export type HubAccess = "none" | "github_app" | "token";

/** A product made of several repos (and databases) that one investigation can look across. */
export interface System {
  id: string;
  name: string;
  description: string | null;
  hubRepoId: string | null;
  hubAccess: HubAccess;
  repositories: Array<{ id: string; fullName: string; description: string | null; workflowStatus: Repo["workflowStatus"] }>;
  databases: Array<{ name: string; description: string | null; secret: string }>;
  serviceMap: { edges: Array<{ from: string; to: string; via?: string | null }> };
  createdAt: string;
}

export interface Metrics {
  days: number;
  issues: number;
  firstReplyMinutes: number | null;
  resolutionHours: number | null;
  resolved: number;
  investigations: number;
  drafts: { sent: number; unchanged: number; edited: number; manual: number };
  pullRequests: { opened: number; merged: number };
  fixesLive: number;
  hoursSaved: number | null;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  body: string;
  tags: string[];
  /** manual | website | file | faq | shop */
  source?: string;
  /** The page or file it came from. */
  sourceRef?: string | null;
  updatedAt: string;
}

export interface Playbook {
  id: string;
  name: string;
  categories: string[];
  keywords: string[];
  steps: string;
  enabled: boolean;
}

// ---- Step 8: Slack, helpdesks, issue trackers ----

export type HelpdeskKind = "zendesk" | "intercom" | "freshdesk" | "hubspot";

export interface SlackChannel {
  id: string;
  name: string;
  isPrivate: boolean;
  isShared: boolean;
  conversationId: string | null;
  audience: "customer" | "internal" | null;
  client: { id: string; name: string } | null;
}

/** A WooCommerce shop connected through the WordPress plugin. */
export interface Shop {
  id: string;
  siteUrl: string;
  name: string | null;
  status: "active" | "error" | "removed";
  /** The shop proved it's the one connected. */
  verified: boolean;
  lastOkAt: string | null;
  lastError: string | null;
  pluginVersion: string | null;
  /** Products and pages read into Knowledge. */
  sync: { state: "none" | "syncing" | "done" | "stalled"; products: number; pages: number; at: string | null };
  /** The chat box on the shop's pages. */
  chat: { enabled: boolean; color: string; greeting: string | null; defaultGreeting: string; links: boolean };
  createdAt: string;
}

export interface Connections {
  slack: Array<{ id: string; teamId: string; teamName: string | null; status: string; shared: boolean; createdAt: string }>;
  slackManifest: Record<string, unknown>;
  /** "Add to Slack" with our own Slack app is available on this server. */
  slackOneClick: boolean;
  slackScopes: string[];
  helpdesks: Array<{
    id: string;
    kind: HelpdeskKind;
    label: string;
    domain: string | null;
    autoNote: boolean;
    status: string;
    webhookUrl: string;
    setup: { steps: string[]; payload: string | null };
    createdAt: string;
  }>;
  trackers: Array<{ id: string; kind: "linear" | "jira" | "github"; label: string; settings: Record<string, unknown>; status: string; createdAt: string }>;
  whatsapp: {
    /** This server has Fixloop's WhatsApp number set up. */
    available: boolean;
    number: string | null;
    connected: { id: string; listenOnly: boolean; startCode: string; link: string | null; createdAt: string } | null;
  };
}

/** Sends a file as the raw request body (Knowledge import); the name goes in the query. */
export async function uploadFile<T>(path: string, file: File): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}${path.includes("?") ? "&" : "?"}name=${encodeURIComponent(file.name)}`, {
      method: "POST",
      headers: { "content-type": file.type || "application/octet-stream" },
      body: file,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection.", 0, "network");
  }
  const data = (await res.json().catch(() => null)) as ({ error?: { code?: string; message?: string } } & Record<string, unknown>) | null;
  if (!res.ok) throw new ApiError(data?.error?.message ?? (res.status === 413 ? "Files can be up to 10 MB" : `Upload failed (${res.status})`), res.status, data?.error?.code ?? "error", data);
  return data as T;
}
