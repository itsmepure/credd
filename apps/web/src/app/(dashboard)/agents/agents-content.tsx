"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  PageHeader,
  StatCard,
  SectionCard,
  StatusBadge,
  SearchInput,
  FilterBar,
  SelectFilter,
  LinkButton,
  Button,
  EmptyState,
  ErrorState,
  StatCardsSkeleton,
  TableSkeleton,
  DetailDrawer,
  Pagination,
  FilterChips,
  SortableTh,
} from "@/components/ui";
import { IconAgents } from "@/components/ui/icons";
import { CreateAgentForm } from "@/components/forms/create-agent-form";
import { AgentDrawerContent } from "@/components/drawers/agent-drawer-content";
import { useAgents } from "@/hooks/api";
import { useTableQueryState } from "@/hooks/useTableQueryState";
import { formatDate } from "@/lib/formatters";
import type { Agent } from "@/lib/api/endpoints/agents";

const AGENT_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "suspended", label: "Suspended" },
  { value: "pending", label: "Pending" },
];

function AgentStatusBadge({ status }: { status: Agent["status"] }) {
  const variant =
    status === "active" ? "success" : status === "suspended" ? "warning" : status === "pending" ? "pending" : "neutral";
  return <StatusBadge variant={variant}>{status}</StatusBadge>;
}

export function AgentsContent() {
  const searchParams = useSearchParams();
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const { data: agents, isLoading, isError, error, refetch } = useAgents();

  useEffect(() => {
    if (searchParams.get("open") === "create") setCreateOpen(true);
  }, [searchParams]);

  const {
    q,
    setSearch,
    page,
    setPage,
    pageSize,
    setPageSize,
    pageSizeOptions,
    sort,
    order,
    setSort,
    filters,
    setFilter,
    clearAllFilters,
    hasActiveFilters,
  } = useTableQueryState({
    sortKeys: ["name", "createdAt", "updatedAt"],
    defaultSortKey: "createdAt",
    defaultSortOrder: "desc",
  });

  const statusFilter = filters.status ?? "";

  const filtered = useMemo(() => {
    let list = agents ?? [];
    if (q.trim()) {
      const lower = q.trim().toLowerCase();
      list = list.filter((a) => a.name.toLowerCase().includes(lower));
    }
    if (statusFilter) {
      list = list.filter((a) => a.status === statusFilter);
    }
    return list;
  }, [agents, q, statusFilter]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    const key = sort ?? "createdAt";
    const dir = order === "desc" ? 1 : -1;
    list.sort((a, b) => {
      const av = key === "name" ? a.name : key === "createdAt" ? a.createdAt : a.updatedAt;
      const bv = key === "name" ? b.name : key === "createdAt" ? b.createdAt : b.updatedAt;
      return av.localeCompare(bv, undefined, { numeric: true }) * dir;
    });
    return list;
  }, [filtered, sort, order]);

  const total = sorted.length;
  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, page, pageSize]);

  const totalAgents = (agents ?? []).length;
  const active = (agents ?? []).filter((a) => a.status === "active").length;
  const inactive = (agents ?? []).filter((a) => a.status === "inactive").length;
  const suspended = (agents ?? []).filter((a) => a.status === "suspended").length;
  const recentAgents = [...(agents ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 3);
  const suspendedList = (agents ?? []).filter((a) => a.status === "suspended");

  const filterChipItems = useMemo(() => {
    const items: { key: string; label: string; value: string }[] = [];
    if (q) items.push({ key: "q", label: "Search", value: q });
    if (statusFilter) {
      const label = AGENT_STATUS_OPTIONS.find((o) => o.value === statusFilter)?.label ?? statusFilter;
      items.push({ key: "status", label: "Status", value: label });
    }
    return items;
  }, [q, statusFilter]);

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Agents" description="Manage AI agents." />
        <ErrorState
          message={error instanceof Error ? error.message : "Failed to load agents"}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agents"
        description="Manage AI agents registered in the system and their linked accounts and cards."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              Create Agent
            </Button>
            <LinkButton href="/agents" variant="secondary">
              Export
            </LinkButton>
          </div>
        }
      />

      {isLoading ? (
        <StatCardsSkeleton count={4} />
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total agents" value={totalAgents} icon={<IconAgents />} />
          <StatCard label="Active" value={active} subtext="operational" icon={<IconAgents />} />
          <StatCard label="Inactive" value={inactive} icon={<IconAgents />} />
          <StatCard label="Suspended" value={suspended} subtext="need review" icon={<IconAgents />} />
        </section>
      )}

      <FilterBar>
        <SearchInput
          placeholder="Search by name..."
          className="w-full sm:w-56 md:w-64"
          value={q}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SelectFilter
          options={AGENT_STATUS_OPTIONS}
          placeholder="All statuses"
          className="w-full sm:w-40"
          value={statusFilter}
          onChange={(e) => setFilter("status", e.target.value || undefined)}
        />
      </FilterBar>

      {hasActiveFilters && (
        <FilterChips
          items={filterChipItems}
          onRemove={(key) => (key === "q" ? setSearch("") : setFilter("status", undefined))}
          onClearAll={clearAllFilters}
          resultCount={filtered.length}
          resultLabel="agents"
        />
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard title="Agents" description="All registered agents">
            {isLoading ? (
              <TableSkeleton rows={5} cols={5} />
            ) : (agents ?? []).length === 0 ? (
              <EmptyState
                title="No agents yet"
                description="Create an agent to get started. Agents can hold accounts and cards."
                action={<Button variant="primary" onClick={() => setCreateOpen(true)}>Create Agent</Button>}
              />
            ) : (
              <>
                <div className="overflow-x-auto rounded-t-card border border-b-0 border-border bg-surface-1">
                  <table className="w-full min-w-[800px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-border bg-surface-2">
                        <SortableTh
                          sortKey="name"
                          currentSort={sort}
                          currentOrder={order}
                          onSort={(k, o) => setSort(k, o)}
                        >
                          Agent name
                        </SortableTh>
                        <th className="px-5 py-3.5 font-medium text-text-muted">Status</th>
                        <SortableTh
                          sortKey="createdAt"
                          currentSort={sort}
                          currentOrder={order}
                          onSort={(k, o) => setSort(k, o)}
                        >
                          Created
                        </SortableTh>
                        <SortableTh
                          sortKey="updatedAt"
                          currentSort={sort}
                          currentOrder={order}
                          onSort={(k, o) => setSort(k, o)}
                        >
                          Updated
                        </SortableTh>
                        <th className="px-5 py-3.5 font-medium text-text-muted">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {paginated.map((row) => (
                        <tr
                          key={row.id}
                          className="cursor-pointer transition-colors hover:bg-surface-2/50"
                          onClick={() => setSelectedAgent(row)}
                        >
                          <td className="px-5 py-3 font-medium text-text-primary">{row.name}</td>
                          <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                            <AgentStatusBadge status={row.status} />
                          </td>
                          <td className="px-5 py-3 text-xs text-text-muted">{formatDate(row.createdAt)}</td>
                          <td className="px-5 py-3 text-xs text-text-muted">{formatDate(row.updatedAt)}</td>
                          <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="text-xs font-medium text-accent-primary hover:text-accent-primary-hover"
                              onClick={() => setSelectedAgent(row)}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination
                  page={page}
                  pageSize={pageSize}
                  totalItems={total}
                  onPageChange={setPage}
                  onPageSizeChange={setPageSize}
                  pageSizeOptions={pageSizeOptions}
                />
              </>
            )}
          </SectionCard>
        </div>

        <div className="space-y-6">
          {suspendedList.length > 0 && (
            <SectionCard title="Suspended agents" description="Need review">
              <ul className="space-y-2">
                {suspendedList.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between rounded-lg border border-border bg-surface-2/30 px-3 py-2"
                  >
                    <span className="text-sm text-text-primary">{a.name}</span>
                    <StatusBadge variant="warning">suspended</StatusBadge>
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}
          <SectionCard title="Recently added" description="Latest agents">
            {recentAgents.length === 0 ? (
              <p className="py-4 text-center text-sm text-text-muted">No agents yet</p>
            ) : (
              <ul className="space-y-2">
                {recentAgents.map((a) => (
                  <li key={a.id} className="rounded-lg border border-border bg-surface-2/30 px-3 py-2">
                    <p className="text-sm text-text-primary">{a.name}</p>
                    <p className="text-xs text-text-muted">{formatDate(a.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>
      </div>

      <CreateAgentForm open={createOpen} onClose={() => setCreateOpen(false)} />

      <DetailDrawer
        open={!!selectedAgent}
        onClose={() => setSelectedAgent(null)}
        title={selectedAgent?.name ?? ""}
        subtitle={selectedAgent ? `ID: ${selectedAgent.id.slice(0, 8)}…` : undefined}
        width="md"
      >
        {selectedAgent && (
          <AgentDrawerContent agent={selectedAgent} onAction={() => { setSelectedAgent(null); setCreateOpen(true); }} />
        )}
      </DetailDrawer>
    </div>
  );
}
