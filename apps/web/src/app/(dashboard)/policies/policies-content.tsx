"use client";

import { useState } from "react";
import Link from "next/link";
import {
  PageHeader,
  StatCard,
  SectionCard,
  StatusBadge,
  DataTableShell,
  SearchInput,
  FilterBar,
  SelectFilter,
  Button,
  PolicyTypeBadge,
  ClearFiltersLink,
  EmptyState,
  ErrorState,
  StatCardsSkeleton,
  TableSkeleton,
} from "@/components/ui";
import type { PolicyType } from "@/components/ui/policy-type-badge";
import { IconPolicies } from "@/components/ui/icons";
import { CreatePolicyForm } from "@/components/forms/create-policy-form";
import { AssignPolicyForm } from "@/components/forms/assign-policy-form";
import { usePolicies, usePolicyAssignments } from "@/hooks/api";
import { formatDate } from "@/lib/formatters";

const POLICY_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "disabled", label: "Disabled" },
];

const POLICY_TYPE_OPTIONS: { value: PolicyType; label: string }[] = [
  { value: "SPEND_LIMIT", label: "Spend limit" },
  { value: "MERCHANT_ALLOWLIST", label: "Merchant allowlist" },
  { value: "MERCHANT_BLOCKLIST", label: "Merchant blocklist" },
  { value: "TIME_WINDOW", label: "Time window" },
  { value: "APPROVAL_REQUIRED", label: "Approval required" },
];

export function PoliciesContent() {
  const [createOpen, setCreateOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignPolicyId, setAssignPolicyId] = useState<string | null>(null);
  const { data: policies, isLoading, isError, error, refetch } = usePolicies();
  const { data: assignments } = usePolicyAssignments();

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Policies" description="Define and assign policies." />
        <ErrorState
          message={error instanceof Error ? error.message : "Failed to load policies"}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const list = policies ?? [];
  const assignmentList = assignments ?? [];
  const total = list.length;
  const active = list.filter((p) => p.status === "active").length;
  const disabled = list.filter((p) => p.status === "disabled").length;
  const assignedCount = assignmentList.length;

  const assignmentCountByPolicy = assignmentList.reduce<Record<string, number>>((acc, a) => {
    acc[a.policyId] = (acc[a.policyId] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader
        title="Policies"
        description="Define and assign spending limits, merchant rules, and approval workflows."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              Create policy
            </Button>
            <Button variant="secondary" onClick={() => { setAssignPolicyId(null); setAssignOpen(true); }}>
              Assign policy
            </Button>
          </div>
        }
      />

      {isLoading ? (
        <StatCardsSkeleton count={4} />
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total policies" value={total} icon={<IconPolicies />} />
          <StatCard label="Active" value={active} subtext="enabled" icon={<IconPolicies />} />
          <StatCard label="Disabled" value={disabled} icon={<IconPolicies />} />
          <StatCard label="Assignments" value={assignedCount} subtext="active links" icon={<IconPolicies />} />
        </section>
      )}

      <FilterBar>
        <SearchInput placeholder="Search by policy name..." className="w-full sm:w-56 md:w-64" />
        <SelectFilter options={POLICY_STATUS_OPTIONS} placeholder="All statuses" className="w-full sm:w-36" />
        <SelectFilter options={POLICY_TYPE_OPTIONS} placeholder="All types" className="w-full sm:w-40" />
        <ClearFiltersLink />
      </FilterBar>

      <SectionCard title="Policies" description="All policies">
          {isLoading ? (
            <TableSkeleton rows={5} cols={6} />
          ) : list.length === 0 ? (
            <EmptyState
              title="No policies yet"
              description="Create a policy to control spending, merchants, or approval flows."
              action={<Button variant="primary" onClick={() => setCreateOpen(true)}>Create policy</Button>}
            />
          ) : (
            <DataTableShell
              headers={["Name", "Type", "Status", "Assignments", "Updated", "Actions"]}
            >
              {list.map((row) => (
                <tr key={row.id} className="transition-colors hover:bg-surface-2/50">
                  <td className="px-5 py-3 font-medium text-text-primary">{row.name}</td>
                  <td className="px-5 py-3">
                    <PolicyTypeBadge type={row.type as PolicyType} />
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge variant={row.status === "active" ? "success" : "neutral"}>
                      {row.status}
                    </StatusBadge>
                  </td>
                  <td className="px-5 py-3 font-mono text-sm text-text-secondary">
                    {assignmentCountByPolicy[row.id] ?? 0}
                  </td>
                  <td className="px-5 py-3 text-xs text-text-muted">{formatDate(row.updatedAt)}</td>
                  <td className="px-5 py-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => { setAssignPolicyId(row.id); setAssignOpen(true); }}
                      className="text-xs font-medium text-text-secondary hover:text-accent-primary"
                    >
                      Assign
                    </button>
                    <Link
                      href={`/policies/${row.id}`}
                      className="text-xs font-medium text-accent-primary hover:text-accent-primary-hover"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </DataTableShell>
          )}
        </SectionCard>
      <CreatePolicyForm open={createOpen} onClose={() => setCreateOpen(false)} />
      <AssignPolicyForm
        open={assignOpen}
        onClose={() => { setAssignOpen(false); setAssignPolicyId(null); }}
        preselectedPolicyId={assignPolicyId ?? undefined}
      />
    </div>
  );
}
