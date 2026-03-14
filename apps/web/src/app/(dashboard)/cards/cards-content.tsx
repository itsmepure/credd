"use client";

import { useState } from "react";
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
  BooleanBadge,
  EmptyState,
  ErrorState,
  StatCardsSkeleton,
  TableSkeleton,
} from "@/components/ui";
import { IconCards } from "@/components/ui/icons";
import { CreateCardForm } from "@/components/forms/create-card-form";
import { UpdateCardStatusForm } from "@/components/forms/update-card-status-form";
import { ToggleCardSpendingDialog } from "@/components/forms/toggle-card-spending-dialog";
import { CardDrawerContent } from "@/components/drawers/card-drawer-content";
import { DetailDrawer } from "@/components/ui";
import { useCards } from "@/hooks/api";
import { formatDate } from "@/lib/formatters";
import type { Card } from "@/lib/api/endpoints/cards";

const CARD_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "frozen", label: "Frozen" },
  { value: "terminated", label: "Terminated" },
];

const SPENDING_OPTIONS = [
  { value: "on", label: "Spending on" },
  { value: "off", label: "Spending off" },
];

function CardStatusBadge({ status }: { status: Card["status"] }) {
  const variant =
    status === "active" ? "success" : status === "frozen" ? "warning" : "neutral";
  return <StatusBadge variant={variant}>{status}</StatusBadge>;
}

export function CardsContent() {
  const [createOpen, setCreateOpen] = useState(false);
  const [statusCard, setStatusCard] = useState<Card | null>(null);
  const [spendingCard, setSpendingCard] = useState<Card | null>(null);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const { data: cards, isLoading, isError, error, refetch } = useCards();

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Cards" description="Manage cards." />
        <ErrorState
          message={error instanceof Error ? error.message : "Failed to load cards"}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const list = cards ?? [];
  const total = list.length;
  const active = list.filter((c) => c.status === "active").length;
  const frozen = list.filter((c) => c.status === "frozen").length;
  const spendingDisabled = list.filter((c) => c.status === "active" && !c.spendingEnabled).length;
  const spendingDisabledList = list.filter((c) => !c.spendingEnabled && c.status === "active");
  const recentlyFrozen = list.filter((c) => c.status === "frozen");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cards"
        description="Manage virtual cards assigned to agent accounts."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              Create Card
            </Button>
            <LinkButton href="/transactions" variant="secondary">
              View Card Activity
            </LinkButton>
          </div>
        }
      />

      {isLoading ? (
        <StatCardsSkeleton count={4} />
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total cards" value={total} icon={<IconCards />} />
          <StatCard label="Active" value={active} subtext="operational" icon={<IconCards />} />
          <StatCard label="Frozen" value={frozen} icon={<IconCards />} />
          <StatCard label="Spending disabled" value={spendingDisabled} subtext="manually off" icon={<IconCards />} />
        </section>
      )}

      <FilterBar>
        <SearchInput placeholder="Search by ref, agent, or account..." className="w-full sm:w-56 md:w-72" />
        <SelectFilter options={CARD_STATUS_OPTIONS} placeholder="All statuses" className="w-full sm:w-36" />
        <SelectFilter options={SPENDING_OPTIONS} placeholder="Spending" className="w-full sm:w-36" />
      </FilterBar>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard title="Cards" description="All cards">
            {isLoading ? (
              <TableSkeleton rows={5} cols={9} />
            ) : list.length === 0 ? (
              <EmptyState
                title="No cards yet"
                description="Create a card linked to an account to get started."
                action={<Button variant="primary" onClick={() => setCreateOpen(true)}>Create Card</Button>}
              />
            ) : (
              <DataTableShell
                headers={["Card", "Agent", "Account", "Last 4", "Brand", "Status", "Spending", "Updated", "Actions"]}
              >
                {list.map((row) => (
                  <tr
                    key={row.id}
                    className="cursor-pointer transition-colors hover:bg-surface-2/50"
                    onClick={() => setSelectedCard(row)}
                  >
                    <td className="px-5 py-3 font-medium text-text-primary">
                      {row.cardRef ?? `Card ${row.id.slice(0, 8)}`}
                    </td>
                    <td className="px-5 py-3 text-xs text-text-secondary">{row.agentId.slice(0, 8)}…</td>
                    <td className="px-5 py-3 text-xs text-text-secondary">{row.accountId.slice(0, 8)}…</td>
                    <td className="px-5 py-3 font-mono text-sm text-text-primary">{row.last4 ?? "—"}</td>
                    <td className="px-5 py-3 text-sm text-text-secondary">{row.brand ?? "—"}</td>
                    <td className="px-5 py-3">
                      <CardStatusBadge status={row.status} />
                    </td>
                    <td className="px-5 py-3">
                      <BooleanBadge value={row.spendingEnabled} />
                    </td>
                    <td className="px-5 py-3 text-xs text-text-muted">{formatDate(row.updatedAt)}</td>
                    <td className="px-5 py-3 flex flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setStatusCard(row)}
                        className="text-xs font-medium text-text-secondary hover:text-accent-primary"
                      >
                        Status
                      </button>
                      {row.status === "active" && (
                        <button
                          type="button"
                          onClick={() => setSpendingCard(row)}
                          className="text-xs font-medium text-text-secondary hover:text-accent-primary"
                        >
                          {row.spendingEnabled ? "Disable spending" : "Enable spending"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedCard(row)}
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
          {spendingDisabledList.length > 0 && (
            <SectionCard title="Spending disabled" description="Active cards with spending off">
              <ul className="space-y-2">
                {spendingDisabledList.slice(0, 4).map((c) => (
                  <li key={c.id} className="rounded-lg border border-border bg-surface-2/30 px-3 py-2">
                    <p className="text-sm text-text-primary">{c.cardRef ?? c.id.slice(0, 8)}</p>
                    <BooleanBadge value={false} />
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}
          {recentlyFrozen.length > 0 && (
            <SectionCard title="Recently frozen" description="Cards on hold">
              <ul className="space-y-2">
                {recentlyFrozen.slice(0, 4).map((c) => (
                  <li key={c.id} className="rounded-lg border border-border bg-surface-2/30 px-3 py-2">
                    <p className="text-sm text-text-primary">{c.cardRef ?? c.id.slice(0, 8)}</p>
                    <StatusBadge variant="warning">frozen</StatusBadge>
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}
        </div>
      </div>
      <DetailDrawer
        open={!!selectedCard}
        onClose={() => setSelectedCard(null)}
        title={selectedCard ? (selectedCard.cardRef ?? `Card ${selectedCard.id.slice(0, 8)}…`) : ""}
        subtitle={selectedCard ? `${selectedCard.brand ?? "—"} · ${selectedCard.last4 ?? "—"}` : undefined}
        width="md"
      >
        {selectedCard && <CardDrawerContent card={selectedCard} />}
      </DetailDrawer>
      <CreateCardForm open={createOpen} onClose={() => setCreateOpen(false)} />
      <UpdateCardStatusForm
        open={!!statusCard}
        onClose={() => setStatusCard(null)}
        card={statusCard}
      />
      <ToggleCardSpendingDialog
        open={!!spendingCard}
        onClose={() => setSpendingCard(null)}
        card={spendingCard}
      />
    </div>
  );
}
