"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api, errorMessage, type KnowledgeArticle, type Playbook } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { KnowledgeImport } from "@/components/level1";
import { Badge, Button, Card, Empty, ErrorText, Spinner, inputClass, timeAgo } from "@/components/ui";

const splitList = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

/** What investigations learn from: the team's docs, playbooks per issue type, and draft edits. */
export default function KnowledgePage() {
  const articles = useApi<{ articles: KnowledgeArticle[]; shopProducts?: number }>("/knowledge/articles");
  const playbooks = useApi<{ playbooks: Playbook[]; categories: string[] }>("/knowledge/playbooks");
  const edits = useApi<{ edits: Array<{ id: string; issueId: string; before: string; after: string; sentAt: string }> }>("/knowledge/edits");
  const [error, setError] = useState("");

  async function run(fn: () => Promise<unknown>, reload: () => void) {
    setError("");
    try {
      await fn();
      reload();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (!articles.data || !playbooks.data || !edits.data) {
    const err = articles.error || playbooks.error || edits.error;
    return err ? <ErrorText>{err}</ErrorText> : <Spinner />;
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">Knowledge</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Investigations read this before answering. Runbooks in your own repo work too: put them in <code className="rounded bg-zinc-100 px-1">docs/runbooks</code>,{" "}
          <code className="rounded bg-zinc-100 px-1">runbooks</code> or <code className="rounded bg-zinc-100 px-1">.fixloop/knowledge</code>, or list folders under{" "}
          <code className="rounded bg-zinc-100 px-1">knowledge:</code> in <code className="rounded bg-zinc-100 px-1">.fixloop.yml</code>. Past resolved issues are used too, only
          for the same client.
        </p>
      </div>
      <ErrorText>{error}</ErrorText>

      <Card title="Add from your website or files">
        <KnowledgeImport onChange={articles.reload} />
      </Card>

      <Card title={`Articles (${articles.data.articles.length})`}>
        <div className="flex flex-col gap-3">
          {!!articles.data.shopProducts && (
            <p className="rounded-md bg-zinc-50 px-3 py-2 text-sm text-zinc-600">
              Plus {articles.data.shopProducts.toLocaleString("en")} product{articles.data.shopProducts === 1 ? "" : "s"} from{" "}
              <Link className="text-blue-700 hover:underline" href="/integrations#shop">
                your shop
              </Link>
              , kept up to date by the plugin.
            </p>
          )}
          {articles.data.articles.map((a) => (
            <ArticleRow
              key={a.id}
              article={a}
              onSave={(body) => run(() => api(`/knowledge/articles/${a.id}`, { method: "PATCH", body }), articles.reload)}
              onDelete={() => run(() => api(`/knowledge/articles/${a.id}`, { method: "DELETE" }), articles.reload)}
            />
          ))}
          <ArticleForm onSave={(body) => run(() => api("/knowledge/articles", { method: "POST", body }), articles.reload)} />
        </div>
      </Card>

      <Card title={`Playbooks (${playbooks.data.playbooks.length})`}>
        <div className="flex flex-col gap-3">
          <p className="text-xs text-zinc-500">Steps to try first for one kind of issue. Picked by triage category and by words in the report.</p>
          {playbooks.data.playbooks.map((p) => (
            <PlaybookRow
              key={p.id}
              playbook={p}
              categories={playbooks.data!.categories}
              onSave={(body) => run(() => api(`/knowledge/playbooks/${p.id}`, { method: "PATCH", body }), playbooks.reload)}
              onDelete={() => run(() => api(`/knowledge/playbooks/${p.id}`, { method: "DELETE" }), playbooks.reload)}
            />
          ))}
          <PlaybookForm categories={playbooks.data.categories} onSave={(body) => run(() => api("/knowledge/playbooks", { method: "POST", body }), playbooks.reload)} />
        </div>
      </Card>

      <Card title="Learned from your edits">
        {edits.data.edits.length === 0 ? (
          <Empty title="No edited drafts yet">When your team changes a draft before sending it, the next drafts for that client follow the same style.</Empty>
        ) : (
          <ul className="flex flex-col divide-y divide-zinc-100 text-sm">
            {edits.data.edits.map((e) => (
              <li key={e.id} className="grid gap-2 py-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-zinc-500">The agent wrote</p>
                  <p className="whitespace-pre-wrap text-zinc-500 line-through decoration-zinc-300">{e.before}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-500">
                    Your team sent ·{" "}
                    <Link className="text-blue-700 hover:underline" href={`/issues/${e.issueId}`}>
                      {timeAgo(e.sentAt)}
                    </Link>
                  </p>
                  <p className="whitespace-pre-wrap text-zinc-800">{e.after}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

type ArticleBody = { title: string; body: string; tags: string[] };

function ArticleForm({ initial, onSave, onCancel }: { initial?: KnowledgeArticle; onSave: (b: ArticleBody) => Promise<void>; onCancel?: () => void }) {
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true);
    await onSave({ title: String(f.get("title")).trim(), body: String(f.get("body")).trim(), tags: splitList(String(f.get("tags") ?? "")) });
    setBusy(false);
    if (!initial) form.reset();
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-md border border-dashed border-zinc-300 p-3 text-sm">
      <input name="title" className={inputClass} placeholder="Title, e.g. Payout failures runbook" defaultValue={initial?.title} required maxLength={200} />
      <textarea name="body" className={inputClass} rows={initial ? 8 : 4} placeholder="What to check and what to tell the customer" defaultValue={initial?.body} required maxLength={20000} />
      <input name="tags" className={inputClass} placeholder="Tags, separated by commas (optional)" defaultValue={initial?.tags.join(", ")} />
      <div className="flex gap-2">
        <Button type="submit" variant="secondary" disabled={busy}>
          {initial ? "Save" : "Add article"}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

function ArticleRow({ article, onSave, onDelete }: { article: KnowledgeArticle; onSave: (b: ArticleBody) => Promise<void>; onDelete: () => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  if (editing)
    return (
      <ArticleForm
        initial={article}
        onCancel={() => setEditing(false)}
        onSave={async (b) => {
          await onSave(b);
          setEditing(false);
        }}
      />
    );
  return (
    <div className="flex items-start justify-between gap-2 text-sm">
      <div>
        <p className="font-medium">{article.title}</p>
        <p className="line-clamp-2 text-xs text-zinc-500">{article.body}</p>
        {article.tags.length > 0 && <p className="mt-0.5 text-xs text-zinc-400">{article.tags.join(" · ")}</p>}
        {article.source && article.source !== "manual" && (
          <p className="mt-0.5 truncate text-xs text-zinc-400">
            {article.source === "website" ? "From your website" : article.source === "file" ? "From a file" : article.source === "shop" ? "From your shop. Change it in WordPress and it updates here." : "Typed question"}
            {article.sourceRef && article.source !== "shop" ? `: ${article.sourceRef}` : ""}
          </p>
        )}
      </div>
      {article.source !== "shop" && (
        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <Button variant="ghost" onClick={() => window.confirm(`Delete "${article.title}"?`) && void onDelete()}>
            Delete
          </Button>
        </div>
      )}
    </div>
  );
}

type PlaybookBody = { name: string; categories: string[]; keywords: string[]; steps: string; enabled?: boolean };

function PlaybookForm({ initial, categories, onSave, onCancel }: { initial?: Playbook; categories: string[]; onSave: (b: PlaybookBody) => Promise<void>; onCancel?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<string[]>(initial?.categories ?? []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true);
    await onSave({ name: String(f.get("name")).trim(), steps: String(f.get("steps")).trim(), keywords: splitList(String(f.get("keywords") ?? "")), categories: picked });
    setBusy(false);
    if (!initial) {
      form.reset();
      setPicked([]);
    }
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-md border border-dashed border-zinc-300 p-3 text-sm">
      <input name="name" className={inputClass} placeholder="Name, e.g. Failed payout" defaultValue={initial?.name} required maxLength={200} />
      <div className="flex flex-wrap gap-3 text-xs">
        <span className="text-zinc-500">Categories (none = any):</span>
        {categories.map((c) => (
          <label key={c} className="flex items-center gap-1">
            <input type="checkbox" checked={picked.includes(c)} onChange={(e) => setPicked(e.target.checked ? [...picked, c] : picked.filter((x) => x !== c))} />
            {c.replace(/_/g, " ")}
          </label>
        ))}
      </div>
      <input name="keywords" className={inputClass} placeholder="Words in the report, separated by commas, e.g. payout, transfer" defaultValue={initial?.keywords.join(", ")} />
      <textarea name="steps" className={inputClass} rows={4} placeholder={"1. Check the payouts table for the order\n2. Check the provider's status page\n3. Look at the webhook log"} defaultValue={initial?.steps} required maxLength={5000} />
      <div className="flex gap-2">
        <Button type="submit" variant="secondary" disabled={busy}>
          {initial ? "Save" : "Add playbook"}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

function PlaybookRow({
  playbook,
  categories,
  onSave,
  onDelete,
}: {
  playbook: Playbook;
  categories: string[];
  onSave: (b: Partial<PlaybookBody>) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  if (editing)
    return (
      <PlaybookForm
        initial={playbook}
        categories={categories}
        onCancel={() => setEditing(false)}
        onSave={async (b) => {
          await onSave(b);
          setEditing(false);
        }}
      />
    );
  return (
    <div className="flex items-start justify-between gap-2 text-sm">
      <div>
        <p className="flex items-center gap-2 font-medium">
          {playbook.name}
          {!playbook.enabled && <Badge value="closed" label="off" />}
        </p>
        <p className="text-xs text-zinc-500">
          {playbook.categories.length ? playbook.categories.join(", ") : "any category"}
          {playbook.keywords.length ? ` · when the report says ${playbook.keywords.join(", ")}` : ""}
        </p>
      </div>
      <div className="flex shrink-0 gap-1">
        <Button variant="ghost" onClick={() => void onSave({ enabled: !playbook.enabled })}>
          {playbook.enabled ? "Turn off" : "Turn on"}
        </Button>
        <Button variant="ghost" onClick={() => setEditing(true)}>
          Edit
        </Button>
        <Button variant="ghost" onClick={() => window.confirm(`Delete "${playbook.name}"?`) && void onDelete()}>
          Delete
        </Button>
      </div>
    </div>
  );
}
