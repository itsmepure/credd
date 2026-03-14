"use client";

import { useState } from "react";
import Link from "next/link";
import {
  PageHeader,
  StatCard,
  SectionCard,
  DataTableShell,
  SearchInput,
  FilterBar,
  SelectFilter,
  LinkButton,
  Button,
  MonospaceValue,
  StatusBadge,
  EmptyState,
  ErrorState,
  StatCardsSkeleton,
  TableSkeleton,
} from "@/components/ui";
import { IconApprovals } from "@/components/ui/icons";
import { ApproveRequestForm } from "@/components/forms/approve-request-form";
import { DeclineRequestForm } from "@/components/forms/decline-request-form";
import { ApprovalDrawerContent } from "@/components/drawers/approval-drawer-content";
import { DetailDrawer } from "@/components/ui";
import { useApprovals } from "@/hooks/api";
import { useApprovalsSummary } from "@/hooks/api/useMonitoring";
import { formatDateTime } from "@/lib/formatters";
import type { ApprovalRequest } from "@/lib/api/endpoints/approvals";

const APPROVAL_STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "DECLINED", label: "Declined" },
];

function ApprovalStatusBadge({ status }: { status: ApprovalRequest["status"] }) {
  const variant = status === "PENDING" ? "pending" : status === "APPROVED" ? "success" : "danger";
  return <StatusBadge variant={variant}>{status}</StatusBadge>;
}

export function ApprovalsContent() {
  const [approveApproval, setApproveApproval] = useState<ApprovalRequest | null>(null);
  const [declineApproval, setDeclineApproval] = useState<ApprovalRequest | null>(null);
  const [selectedApproval, setSelectedApproval] = useState<ApprovalRequest | null>(null);
  const { data: approvals, isLoading, isError, error, refetch } = useApprovals();
  const { data: summary } = useApprovalsSummary();

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Approvals" description="Review approval requests." />
        <ErrorState
          message={error instanceof Error ? error.message : "Failed to load approvals"}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const list = approvals ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Approvals"
        description="Human-in-the-loop review console for transactions that require manual approval."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <LinkButton href="/approvals" variant="primary">
              Review queue
            </LinkButton>
            <LinkButton href="/transactions" variant="secondary">
              View transactions
            </LinkButton>
          </div>
        }
      />

      {summary ? (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Pending" value={summary.pendingApprovalRequests} subtext="need review" icon={<IconApprovals />} />
          <StatCard label="Approved" value={summary.approvedApprovalRequests} icon={<IconApprovals />} />
          <StatCard label="Declined" value={summary.declinedApprovalRequests} icon={<IconApprovals />} />
          <StatCard label="Total requests" value={summary.totalApprovalRequests} icon={<IconApprovals />} />
        </section>
      ) : (
        <StatCardsSkeleton count={4} />
      )}

      <FilterBar>
        <SearchInput placeholder="Search approval ID..." className="w-full sm:w-56 md:w-64" />
        <SelectFilter options={APPROVAL_STATUS_OPTIONS} placeholder="All statuses" className="w-full sm:w-36" />
      </FilterBar>

      <SectionCard title="Approval requests" description="Pending and recent decisions">
        {isLoading ? (
          <TableSkeleton rows={5} cols={7} />
        ) : list.length === 0 ? (
          <EmptyState
            title="No approval requests"
            description="When transactions require manual review, they will appear here."
          />
        ) : (
          <DataTableShell
            headers={["Approval ID", "Transaction ID", "Status", "Requested reason", "Requested at", "Reviewed at", "Actions"]}
          >
            {list.map((row) => (
              <tr
                key={row.id}
                className={`cursor-pointer transition-colors hover:bg-surface-2/50 ${row.status === "PENDING" ? "bg-status-warning/5" : ""}`}
                onClick={() => setSelectedApproval(row)}
              >
                <td className="px-5 py-3">
                  <MonospaceValue>{row.id.slice(0, 8)}…</MonospaceValue>
                </td>
                <td className="px-5 py-3">
                  <Link
                    href={`/transactions?highlight=${row.transactionId}`}
                    className="font-mono text-xs text-accent-primary hover:text-accent-primary-hover"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {row.transactionId.slice(0, 8)}…
                  </Link>
                </td>
                <td className="px-5 py-3">
                  <ApprovalStatusBadge status={row.status} />
                </td>
                <td className="px-5 py-3 text-xs text-text-muted max-w-[140px] truncate" title={row.requestedReason ?? undefined}>
                  {row.requestedReason ?? "—"}
                </td>
                <td className="px-5 py-3 text-xs text-text-muted">{formatDateTime(row.createdAt)}</td>
                <td className="px-5 py-3 text-xs text-text-muted">{row.reviewedAt ? formatDateTime(row.reviewedAt) : "—"}</td>
                <td className="px-5 py-3 flex flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  {row.status === "PENDING" ? (
                    <>
                      <Button variant="primary" className="text-xs py-1 px-2" onClick={() => setApproveApproval(row)}>
                        Approve
                      </Button>
                      <Button variant="secondary" className="text-xs py-1 px-2" onClick={() => setDeclineApproval(row)}>
                        Decline
                      </Button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="text-xs font-medium text-accent-primary hover:text-accent-primary-hover"
                      onClick={() => setSelectedApproval(row)}
                    >
                      View
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </DataTableShell>
        )}
      </SectionCard>
      <DetailDrawer
        open={!!selectedApproval}
        onClose={() => setSelectedApproval(null)}
        title={selectedApproval ? `Approval ${selectedApproval.id.slice(0, 8)}…` : ""}
        subtitle={selectedApproval ? selectedApproval.status : undefined}
        width="md"
      >
        {selectedApproval && (
          <ApprovalDrawerContent
            approval={selectedApproval}
            onApprove={() => {
              setApproveApproval(selectedApproval);
              setSelectedApproval(null);
            }}
            onDecline={() => {
              setDeclineApproval(selectedApproval);
              setSelectedApproval(null);
            }}
          />
        )}
      </DetailDrawer>
      <ApproveRequestForm
        open={!!approveApproval}
        onClose={() => setApproveApproval(null)}
        approval={approveApproval}
      />
      <DeclineRequestForm
        open={!!declineApproval}
        onClose={() => setDeclineApproval(null)}
        approval={declineApproval}
      />
    </div>
  );
}
