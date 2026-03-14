"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  PageHeader,
  StatCard,
  SectionCard,
  StatusBadge,
  DataTableShell,
  SearchInput,
  FilterBar,
  SelectFilter,
  LinkButton,
  Button,
  MonospaceValue,
  EmptyState,
  ErrorState,
  StatCardsSkeleton,
  TableSkeleton,
} from "@/components/ui";
import { IconAccounts } from "@/components/ui/icons";
import { CreateAccountForm } from "@/components/forms/create-account-form";
import { UpdateAccountStatusForm } from "@/components/forms/update-account-status-form";
import { AccountDrawerContent } from "@/components/drawers/account-drawer-content";
import { DetailDrawer } from "@/components/ui";
import { useAccounts } from "@/hooks/api";
import { formatMinorToCurrency, formatDate } from "@/lib/formatters";
import type { Account } from "@/lib/api/endpoints/accounts";

const ACCOUNT_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "frozen", label: "Frozen" },
  { value: "closed", label: "Closed" },
];

const CURRENCY_OPTIONS = [
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "GBP", label: "GBP" },
];

function AccountStatusBadge({ status }: { status: Account["status"] }) {
  const variant = status === "active" ? "success" : status === "frozen" ? "warning" : "neutral";
  return <StatusBadge variant={variant}>{status}</StatusBadge>;
}

export function AccountsContent() {
  const searchParams = useSearchParams();
  const [createOpen, setCreateOpen] = useState(false);
  const [statusAccount, setStatusAccount] = useState<Account | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const { data: accounts, isLoading, isError, error, refetch } = useAccounts();

  useEffect(() => {
    if (searchParams.get("open") === "create") setCreateOpen(true);
  }, [searchParams]);

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Accounts" description="View and manage accounts." />
        <ErrorState
          message={error instanceof Error ? error.message : "Failed to load accounts"}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const list = accounts ?? [];
  const total = list.length;
  const active = list.filter((a) => a.status === "active").length;
  const frozen = list.filter((a) => a.status === "frozen").length;
  const totalBalance = list.reduce((sum, a) => sum + a.balanceMinor, 0);
  const largestBalances = [...list]
    .filter((a) => a.status === "active")
    .sort((a, b) => b.balanceMinor - a.balanceMinor)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accounts"
        description="View and manage financial accounts assigned to AI agents."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              Create Account
            </Button>
            <LinkButton href="/overview" variant="secondary">
              View Balances
            </LinkButton>
          </div>
        }
      />

      {isLoading ? (
        <StatCardsSkeleton count={4} />
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total accounts" value={total} icon={<IconAccounts />} />
          <StatCard label="Active" value={active} subtext="operational" icon={<IconAccounts />} />
          <StatCard label="Frozen" value={frozen} subtext="hold" icon={<IconAccounts />} />
          <StatCard
            label="Total managed balance"
            value={formatMinorToCurrency(totalBalance)}
            icon={<IconAccounts />}
          />
        </section>
      )}

      <FilterBar>
        <SearchInput placeholder="Search by name or ref..." className="w-full sm:w-56 md:w-64" />
        <SelectFilter options={ACCOUNT_STATUS_OPTIONS} placeholder="All statuses" className="w-full sm:w-36" />
        <SelectFilter options={CURRENCY_OPTIONS} placeholder="All currencies" className="w-full sm:w-36" />
      </FilterBar>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard title="Accounts" description="All accounts">
            {isLoading ? (
              <TableSkeleton rows={5} cols={9} />
            ) : list.length === 0 ? (
              <EmptyState
                title="No accounts yet"
                description="Create an account linked to an agent to get started."
                action={<Button variant="primary" onClick={() => setCreateOpen(true)}>Create Account</Button>}
              />
            ) : (
              <DataTableShell
                headers={["Account name", "Agent", "Currency", "Balance", "Available", "Status", "Ref", "Updated", "Actions"]}
              >
                {list.map((row) => (
                  <tr
                    key={row.id}
                    className="cursor-pointer transition-colors hover:bg-surface-2/50"
                    onClick={() => setSelectedAccount(row)}
                  >
                    <td className="px-5 py-3 font-medium text-text-primary">{row.name}</td>
                    <td className="px-5 py-3">
                      <MonospaceValue>{row.agentId.slice(0, 8)}…</MonospaceValue>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-text-secondary">{row.currency}</td>
                    <td className="px-5 py-3 font-mono text-sm tabular-nums text-text-primary">
                      {formatMinorToCurrency(row.balanceMinor, row.currency)}
                    </td>
                    <td className="px-5 py-3 font-mono text-sm tabular-nums text-text-secondary">
                      {formatMinorToCurrency(row.availableBalanceMinor, row.currency)}
                    </td>
                    <td className="px-5 py-3">
                      <AccountStatusBadge status={row.status} />
                    </td>
                    <td className="px-5 py-3">
                      {row.accountRef ? <MonospaceValue>{row.accountRef}</MonospaceValue> : "—"}
                    </td>
                    <td className="px-5 py-3 text-xs text-text-muted">{formatDate(row.updatedAt)}</td>
                    <td className="px-5 py-3 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setStatusAccount(row)}
                        className="text-xs font-medium text-text-secondary hover:text-accent-primary"
                      >
                        Status
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedAccount(row)}
                        className="text-xs font-medium text-accent-primary hover:text-accent-primary-hover"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </DataTableShell>
            )}
          </SectionCard>
        </div>

        <div className="space-y-6">
          {largestBalances.length > 0 && (
            <SectionCard title="Largest balances" description="By balance">
              <ul className="space-y-2">
                {largestBalances.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between rounded-lg border border-border bg-surface-2/30 px-3 py-2"
                  >
                    <span className="text-sm text-text-primary">{a.name}</span>
                    <span className="font-mono text-sm tabular-nums text-text-primary">
                      {formatMinorToCurrency(a.balanceMinor, a.currency)}
                    </span>
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}
        </div>
      </div>
      <DetailDrawer
        open={!!selectedAccount}
        onClose={() => setSelectedAccount(null)}
        title={selectedAccount?.name ?? ""}
        subtitle={selectedAccount ? `${selectedAccount.currency} · ${selectedAccount.id.slice(0, 8)}…` : undefined}
        width="md"
      >
        {selectedAccount && <AccountDrawerContent account={selectedAccount} />}
      </DetailDrawer>
      <CreateAccountForm open={createOpen} onClose={() => setCreateOpen(false)} />
      <UpdateAccountStatusForm
        open={!!statusAccount}
        onClose={() => setStatusAccount(null)}
        account={statusAccount}
      />
    </div>
  );
}
