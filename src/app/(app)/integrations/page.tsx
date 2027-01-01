"use client";

import Link from "next/link";
import { useCallback } from "react";
import type { Connections, Integrations, ReposResponse } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { GitHubPanel, RepoRow, TelegramPanel, WorkflowInstructions } from "@/components/integrations";
import { HelpdeskPanel, SlackPanel, TrackerPanel, WhatsAppPanel } from "@/components/connections";
import { ShopPanel } from "@/components/shop";
import { Card, Empty, ErrorText, Spinner } from "@/components/ui";

export default function IntegrationsPage() {
  const integ = useApi<Integrations>("/integrations");
  const repoQuery = useApi<ReposResponse>("/github/repositories");
  const conns = useApi<Connections>("/connections");
  const { reload: r1 } = integ;
  const { reload: r2 } = repoQuery;
  const { reload: r3 } = conns;
  const reload = useCallback(() => {
    r1();
    r2();
    r3();
  }, [r1, r2, r3]);

  const error = integ.error || repoQuery.error || conns.error;
  if (!integ.data || !repoQuery.data || !conns.data) return error ? <ErrorText>{error}</ErrorText> : <Spinner />;
  const repos = repoQuery.data.repositories;

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <h1 className="text-xl font-semibold">Integrations</h1>
      <ErrorText>{error}</ErrorText>
      <div id="shop" className="scroll-mt-4">
        <Card title="WooCommerce shop">
          <ShopPanel />
        </Card>
      </div>
      <div id="telegram" className="scroll-mt-4">
        <Card title="Telegram">
          <TelegramPanel integrations={integ.data} onChange={reload} />
        </Card>
      </div>
      <div id="whatsapp" className="scroll-mt-4">
        <Card title="WhatsApp">
          <WhatsAppPanel data={conns.data} onChange={reload} />
        </Card>
      </div>
      <div id="slack" className="scroll-mt-4">
        <Card title="Slack">
          <SlackPanel data={conns.data} onChange={reload} />
        </Card>
      </div>
      <div id="helpdesk" className="scroll-mt-4">
        <Card title="Helpdesk">
          <HelpdeskPanel data={conns.data} onChange={reload} />
        </Card>
      </div>
      <div id="github" className="scroll-mt-4">
        <Card title="GitHub">
          <GitHubPanel integrations={integ.data} onChange={reload} />
        </Card>
      </div>
      <Card title={`Repositories (${repos.length})`}>
        {repos.length === 0 ? (
          <Empty title="No repositories yet">
            Install the GitHub App above, or <Link className="underline" href="/setup">follow Setup</Link>.
          </Empty>
        ) : (
          <div className="flex flex-col gap-3">
            {repos.map((r) => (
              <RepoRow key={r.id} repo={r} onChange={reload} />
            ))}
          </div>
        )}
      </Card>
      <div id="trackers" className="scroll-mt-4">
        <Card title="Issue tracker">
          <TrackerPanel data={conns.data} repos={repos} onChange={reload} />
        </Card>
      </div>
      <Card title="Workflow file">
        <WorkflowInstructions template={repoQuery.data.workflowTemplate} file={repoQuery.data.workflowFile} />
      </Card>
    </div>
  );
}
