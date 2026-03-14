"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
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
  DecisionBadge,
  ApprovalStatusBadge,
  ClearFiltersLink,
  EmptyState,
  ErrorState,
  StatCardsSkeleton,
  TableSkeleton,
  DetailDrawer,
} from "@/components/ui";
import { IconTransactions } from "@/components/ui/icons";
import { AttemptTransactionForm } from "@/components/forms/attempt-transaction-form";
import { TransactionDrawerContent } from "@/components/drawers/transaction-drawer-content";
import { useTransactions } from "@/hooks/api";
import { useTransactionsSummary } from "@/hooks/api/useMonitoring";
import { formatMinorToCurrency, formatDateTime } from "@/lib/formatters";
import type { Transaction } from "@/lib/api/endpoints/transactions";

const DECISION_OPTIONS = [
  { value: "ALLOW", label: "Allow" },
  { value: "DENY", label: "Deny" },
  { value: "REVIEW", label: "Review" },
];

const APPROVAL_STATUS_OPTIONS = [
  { value: "NONE", label: "None" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "DECLINED", label: "Declined" },
];

export function TransactionsContent() {
  const searchParams = useSearchParams();
  const [attemptOpen, setAttemptOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const { data: transactions, isLoading, isError, error, refetch } = useTransactions(200);
  const { data: txSummary } = useTransactionsSummary();
  const list = transactions ?? [];

  useEffect(() => {
    if (searchParams.get("open") === "attempt") setAttemptOpen(true);
  }, [searchParams]);

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Transactions" description="View transactions." />
        <ErrorState
          message={error instanceof Error ? error.message : "Failed to load transactions"}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const summary = txSummary;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="View financial activity performed by AI agents."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={() => setAttemptOpen(true)}>
              Attempt transaction
            </Button>
            <LinkButton href="/transactions" variant="secondary">
              Export
            </LinkButton>
            <LinkButton href="/overview" variant="secondary">
              Overview
            </LinkButton>
          </div>
        }
      />

      {summary ? (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard label="Total transactions" value={summary.totalTransactions} icon={<IconTransactions />} />
          <StatCard label="Approved" value={summary.approvedTransactions} subtext="allowed" icon={<IconTransactions />} />
          <StatCard label="Declined" value={summary.declinedTransactions} icon={<IconTransactions />} />
          <StatCard
            label="Pending review"
            value={summary.reviewPendingTransactions}
            subtext="awaiting approval"
            icon={<IconTransactions />}
          />
          <StatCard label="Pending" value={summary.pendingTransactions} icon={<IconTransactions />} />
        </section>
      ) : (
        <StatCardsSkeleton count={5} />
      )}

      <FilterBar>
        <SearchInput placeholder="Search transaction ID..." className="w-full sm:w-56 md:w-64" />
        <SelectFilter options={DECISION_OPTIONS} placeholder="All decisions" className="w-full sm:w-36" />
        <SelectFilter options={APPROVAL_STATUS_OPTIONS} placeholder="Approval status" className="w-full sm:w-40" />
        <ClearFiltersLink />
      </FilterBar>

      <SectionCard title="Transactions" description="Transaction history">
        {isLoading ? (
          <TableSkeleton rows={5} cols={9} />
        ) : list.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            description="Transactions will appear here when agents attempt payments."
          />
        ) : (
          <DataTableShell
            headers={["ID", "Agent", "Amount", "Currency", "Decision", "Approval", "Requested", "Actions"]}
          >
            {list.map((row) => (
              <tr
                key={row.id}
                className="cursor-pointer transition-colors hover:bg-surface-2/50"
                onClick={() => setSelectedTransaction(row)}
              >
                <td className="px-5 py-3">
                  <MonospaceValue>{row.id.slice(0, 8)}…</MonospaceValue>
                </td>
                <td className="px-5 py-3 text-xs text-text-secondary">{row.agentId.slice(0, 8)}…</td>
                <td className="px-5 py-3 font-mono text-sm tabular-nums text-text-primary">
                  {formatMinorToCurrency(row.amountMinor, row.currency)}
                </td>
                <td className="px-5 py-3 font-mono text-xs text-text-secondary">{row.currency}</td>
                <td className="px-5 py-3">
                  <DecisionBadge decision={row.decision} />
                </td>
                <td className="px-5 py-3">
                  <ApprovalStatusBadge status={row.approvalStatus} />
                </td>
                <td className="px-5 py-3 text-xs text-text-muted">{formatDateTime(row.requestedAt)}</td>
                <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="text-xs font-medium text-accent-primary hover:text-accent-primary-hover"
                    onClick={() => setSelectedTransaction(row)}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </DataTableShell>
        )}
      </SectionCard>
      <DetailDrawer
        open={!!selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        title={selectedTransaction ? `Transaction ${selectedTransaction.id.slice(0, 8)}…` : ""}
        subtitle={selectedTransaction ? formatMinorToCurrency(selectedTransaction.amountMinor, selectedTransaction.currency) : undefined}
        width="md"
      >
        {selectedTransaction && <TransactionDrawerContent transaction={selectedTransaction} />}
      </DetailDrawer>
      <AttemptTransactionForm open={attemptOpen} onClose={() => setAttemptOpen(false)} />
    </div>
  );
}
