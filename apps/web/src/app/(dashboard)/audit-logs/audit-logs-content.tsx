"use client";

import { useState } from "react";
import {
  PageHeader,
  StatCard,
  SectionCard,
  DataTableShell,
  SearchInput,
  FilterBar,
  SelectFilter,
  LinkButton,
  MonospaceValue,
  ClearFiltersLink,
  EmptyState,
  ErrorState,
  StatCardsSkeleton,
  TableSkeleton,
  DetailDrawer,
} from "@/components/ui";
import { IconAuditLogs } from "@/components/ui/icons";
import { AuditLogDrawerContent } from "@/components/drawers/audit-log-drawer-content";
import { useAuditLogs } from "@/hooks/api";
import type { AuditLog } from "@/lib/api/endpoints/auditLogs";
import { formatDateTime } from "@/lib/formatters";

const ENTITY_TYPE_OPTIONS = [
  { value: "AGENT", label: "Agent" },
  { value: "ACCOUNT", label: "Account" },
  { value: "CARD", label: "Card" },
  { value: "POLICY", label: "Policy" },
  { value: "TRANSACTION", label: "Transaction" },
  { value: "APPROVAL_REQUEST", label: "Approval request" },
];

export function AuditLogsContent() {
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const { data: logs, isLoading, isError, error, refetch } = useAuditLogs({ limit: 200 });

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Audit Logs" description="Traceability and system activity." />
        <ErrorState
          message={error instanceof Error ? error.message : "Failed to load audit logs"}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const list = logs ?? [];
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const todayCount = list.filter((l) => l.createdAt >= todayStart).length;
  const transactionEvents = list.filter((l) => l.entityType === "TRANSACTION" || l.action.includes("TRANSACTION")).length;
  const policyEvents = list.filter((l) => l.entityType === "POLICY" || l.action.includes("POLICY")).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Traceability and system activity history for platform actions and events."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <LinkButton href="/audit-logs" variant="primary">
              Export
            </LinkButton>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-button border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-3"
            >
              Refresh
            </button>
          </div>
        }
      />

      {!isLoading && list.length > 0 ? (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total events" value={list.length} icon={<IconAuditLogs />} />
          <StatCard label="Today" value={todayCount} subtext="events" icon={<IconAuditLogs />} />
          <StatCard label="Transaction events" value={transactionEvents} icon={<IconAuditLogs />} />
          <StatCard label="Policy events" value={policyEvents} icon={<IconAuditLogs />} />
        </section>
      ) : isLoading ? (
        <StatCardsSkeleton count={4} />
      ) : null}

      <FilterBar>
        <SearchInput placeholder="Search by entity or action..." className="w-full sm:w-56 md:w-64" />
        <SelectFilter options={ENTITY_TYPE_OPTIONS} placeholder="Entity type" className="w-full sm:w-40" />
        <ClearFiltersLink />
      </FilterBar>

      <SectionCard title="Audit log" description="Recent platform events">
        {isLoading ? (
          <TableSkeleton rows={5} cols={7} />
        ) : list.length === 0 ? (
          <EmptyState
            title="No audit log entries"
            description="Platform events will appear here as agents and operators perform actions."
          />
        ) : (
          <DataTableShell
            headers={["ID", "Entity type", "Entity ID", "Action", "Actor", "Time", "Actions"]}
          >
            {list.map((row) => (
              <tr
                key={row.id}
                className="cursor-pointer transition-colors hover:bg-surface-2/50"
                onClick={() => setSelectedLog(row)}
              >
                <td className="px-5 py-3">
                  <MonospaceValue>{row.id.slice(0, 8)}…</MonospaceValue>
                </td>
                <td className="px-5 py-3 text-sm text-text-secondary">{row.entityType}</td>
                <td className="px-5 py-3">
                  <MonospaceValue>{row.entityId.slice(0, 8)}…</MonospaceValue>
                </td>
                <td className="px-5 py-3 text-sm text-text-primary">{row.action}</td>
                <td className="px-5 py-3 text-xs text-text-muted">
                  {row.actorType}
                  {row.actorId ? ` (${row.actorId.slice(0, 6)}…)` : ""}
                </td>
                <td className="px-5 py-3 text-xs text-text-muted">{formatDateTime(row.createdAt)}</td>
                <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="text-xs font-medium text-accent-primary hover:text-accent-primary-hover"
                    onClick={() => setSelectedLog(row)}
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
        open={!!selectedLog}
        onClose={() => setSelectedLog(null)}
        title={selectedLog ? `${selectedLog.entityType} · ${selectedLog.action}` : ""}
        subtitle={selectedLog ? selectedLog.id.slice(0, 8) + "…" : undefined}
        width="md"
      >
        {selectedLog && <AuditLogDrawerContent log={selectedLog} />}
      </DetailDrawer>
    </div>
  );
}
