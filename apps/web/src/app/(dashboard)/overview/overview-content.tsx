"use client";

import Link from "next/link";
import {
  PageHeader,
  StatCard,
  SectionCard,
  LinkButton,
  ActivityFeed,
  HealthStatusCard,
  ApprovalsSummaryCard,
  ErrorState,
  StatCardsSkeleton,
} from "@/components/ui";
import {
  IconAgents,
  IconAccounts,
  IconCards,
  IconApprovals,
  IconTransactions,
} from "@/components/ui/icons";
import { ActivityChart } from "@/components/overview/activity-chart";
import { TopAgentsPanel } from "@/components/overview/top-agents-panel";
import {
  useMonitoringOverview,
  useTransactionsSummary,
  useApprovalsSummary,
  useAgentsActivity,
  useRecentActivity,
} from "@/hooks/api";
import { relativeTime } from "@/lib/formatters";
import type { RecentActivityItem } from "@/lib/api/endpoints/monitoring";

const MOCK_HEALTH = [
  { name: "API", status: "operational" as const },
  { name: "Policy engine", status: "operational" as const },
  { name: "Approval queue", status: "healthy" as const },
  { name: "Monitoring", status: "stable" as const },
];

function activityToFeedItems(items: RecentActivityItem[]): { id: string; message: string; entity?: string; time: string }[] {
  return items.slice(0, 6).map((a) => ({
    id: a.id,
    message: a.action.replace(/_/g, " "),
    entity: a.entityId,
    time: relativeTime(a.createdAt),
  }));
}

export function OverviewContent() {
  const overview = useMonitoringOverview();
  const txSummary = useTransactionsSummary();
  const approvalsSummary = useApprovalsSummary();
  const agentsActivity = useAgentsActivity();
  const recentActivity = useRecentActivity(20);

  const isLoading =
    overview.isLoading || txSummary.isLoading || approvalsSummary.isLoading;
  const isError = overview.isError || txSummary.isError || approvalsSummary.isError;
  const errorMessage =
    overview.error instanceof Error
      ? overview.error.message
      : txSummary.error instanceof Error
        ? txSummary.error.message
        : approvalsSummary.error instanceof Error
          ? approvalsSummary.error.message
          : "Failed to load data";

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Overview" description="Operational control center." />
        <ErrorState
          message={errorMessage}
          onRetry={() => {
            overview.refetch();
            txSummary.refetch();
            approvalsSummary.refetch();
          }}
        />
      </div>
    );
  }

  const data = overview.data;
  const apprData = approvalsSummary.data;
  const agentsData = agentsActivity.data ?? [];
  const recentData = recentActivity.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Operational control center for AI agent spending, approvals, and platform health."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <LinkButton href="/agents" variant="primary">
              Create Agent
            </LinkButton>
            <LinkButton href="/transactions" variant="secondary">
              View Transactions
            </LinkButton>
          </div>
        }
      />

      {isLoading ? (
        <StatCardsSkeleton count={5} />
      ) : data ? (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Total agents"
            value={data.totalAgents}
            subtext={`${data.activeAgents} active`}
            icon={<IconAgents />}
          />
          <StatCard
            label="Active accounts"
            value={data.activeAccounts}
            subtext={`of ${data.totalAccounts} total`}
            icon={<IconAccounts />}
          />
          <StatCard
            label="Active cards"
            value={data.activeCards}
            subtext={`of ${data.totalCards} total`}
            icon={<IconCards />}
          />
          <StatCard
            label="Pending approvals"
            value={data.pendingApprovals}
            subtext="require review"
            icon={<IconApprovals />}
          />
          <StatCard
            label="Total transactions"
            value={data.totalTransactions}
            icon={<IconTransactions />}
          />
        </section>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard
            title="Transaction activity"
            description="7-day volume"
            actions={
              <Link href="/transactions" className="text-xs font-medium text-accent-primary hover:text-accent-primary-hover">
                View all
              </Link>
            }
          >
            <ActivityChart />
          </SectionCard>
        </div>
        <div className="space-y-6">
          <SectionCard title="Approvals summary" description="Review queue">
            {apprData ? (
              <ApprovalsSummaryCard
                pendingCount={apprData.pendingApprovalRequests}
                approvedToday={apprData.approvedApprovalRequests}
                declinedToday={apprData.declinedApprovalRequests}
                averageReviewTime="—"
                action={
                  <Link
                    href="/approvals"
                    className="inline-flex w-full items-center justify-center rounded-button border border-accent-primary/40 bg-accent-primary/10 px-4 py-2 text-sm font-medium text-accent-primary hover:bg-accent-primary/20"
                  >
                    Review approvals
                  </Link>
                }
              />
            ) : (
              <div className="py-4 text-center text-sm text-text-muted">Loading…</div>
            )}
          </SectionCard>
          <SectionCard title="System health" description="Service status">
            <HealthStatusCard items={MOCK_HEALTH} />
          </SectionCard>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard
            title="Recent transactions"
            description="Latest transaction activity"
            actions={
              <Link href="/transactions" className="text-xs font-medium text-accent-primary hover:text-accent-primary-hover">
                View all
              </Link>
            }
          >
            <p className="text-sm text-text-muted">
              View the Transactions page for the full list.
            </p>
          </SectionCard>
        </div>
        <div className="space-y-6">
          <SectionCard title="Recent activity" description="Platform events">
            {recentActivity.isLoading ? (
              <div className="py-4 text-center text-sm text-text-muted">Loading…</div>
            ) : recentData.length > 0 ? (
              <ActivityFeed items={activityToFeedItems(recentData)} />
            ) : (
              <p className="py-4 text-center text-sm text-text-muted">No recent activity</p>
            )}
          </SectionCard>
          <SectionCard title="Top active agents" description="By transaction count">
            {agentsActivity.isLoading ? (
              <div className="py-4 text-center text-sm text-text-muted">Loading…</div>
            ) : agentsData.length > 0 ? (
              <TopAgentsPanel
                agents={agentsData.map((a) => ({
                  id: a.agentId,
                  name: a.agentName,
                  transactionCount: a.transactionCount,
                  status: a.status,
                }))}
              />
            ) : (
              <p className="py-4 text-center text-sm text-text-muted">No agents yet</p>
            )}
          </SectionCard>
        </div>
      </section>

      <SectionCard
        title="Pending approvals"
        description="Transactions awaiting human review"
        actions={
          <Link href="/approvals" className="text-xs font-medium text-accent-primary hover:text-accent-primary-hover">
            View all
          </Link>
        }
      >
        <p className="text-sm text-text-muted">
          {data ? `${data.pendingApprovals} pending. View the Approvals page to review.` : "Loading…"}
        </p>
      </SectionCard>
    </div>
  );
}
