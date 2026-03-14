"use client";

import { DetailDrawerSection, DetailDrawerField } from "@/components/ui/detail-drawer";
import { StatusBadge, BooleanBadge } from "@/components/ui";
import { formatDate } from "@/lib/formatters";
import type { Card } from "@/lib/api/endpoints/cards";

export interface CardDrawerContentProps {
  card: Card;
}

function CardStatusBadge({ status }: { status: Card["status"] }) {
  const variant =
    status === "active" ? "success" : status === "frozen" ? "warning" : "neutral";
  return <StatusBadge variant={variant}>{status}</StatusBadge>;
}

export function CardDrawerContent({ card }: CardDrawerContentProps) {
  return (
    <>
      <DetailDrawerSection title="Card">
        <DetailDrawerField label="Card ref" value={card.cardRef ?? "—"} mono />
        <DetailDrawerField label="Last 4" value={card.last4 ?? "—"} mono />
        <DetailDrawerField label="Brand" value={card.brand ?? "—"} />
        <DetailDrawerField label="Network" value={card.network ?? "—"} />
        <DetailDrawerField label="Status" value={<CardStatusBadge status={card.status} />} />
        <DetailDrawerField label="Spending" value={<BooleanBadge value={card.spendingEnabled} />} />
      </DetailDrawerSection>
      <DetailDrawerSection title="Links & timeline">
        <DetailDrawerField label="Agent ID" value={card.agentId} mono />
        <DetailDrawerField label="Account ID" value={card.accountId} mono />
        <DetailDrawerField label="ID" value={card.id} mono />
        <DetailDrawerField label="Updated" value={formatDate(card.updatedAt)} />
        <DetailDrawerField label="Created" value={formatDate(card.createdAt)} />
      </DetailDrawerSection>
    </>
  );
}
