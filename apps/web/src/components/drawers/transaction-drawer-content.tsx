"use client";

import { DetailDrawerSection, DetailDrawerField } from "@/components/ui/detail-drawer";
import { DecisionBadge, ApprovalStatusBadge } from "@/components/ui";
import { formatMinorToCurrency, formatDateTime } from "@/lib/formatters";
import type { Transaction } from "@/lib/api/endpoints/transactions";

export interface TransactionDrawerContentProps {
  transaction: Transaction;
}

export function TransactionDrawerContent({ transaction }: TransactionDrawerContentProps) {
  return (
    <>
      <DetailDrawerSection title="Transaction">
        <DetailDrawerField label="ID" value={transaction.id} mono />
        <DetailDrawerField label="Ref" value={transaction.transactionRef ?? "—"} mono />
        <DetailDrawerField label="Direction" value={transaction.direction} />
        <DetailDrawerField
          label="Amount"
          value={formatMinorToCurrency(transaction.amountMinor, transaction.currency)}
        />
        <DetailDrawerField label="Currency" value={transaction.currency} mono />
        <DetailDrawerField label="Decision" value={<DecisionBadge decision={transaction.decision} />} />
        <DetailDrawerField
          label="Approval status"
          value={<ApprovalStatusBadge status={transaction.approvalStatus} />}
        />
        <DetailDrawerField label="Status" value={transaction.status} />
        {transaction.declinedReason && (
          <DetailDrawerField label="Declined reason" value={transaction.declinedReason} />
        )}
      </DetailDrawerSection>
      <DetailDrawerSection title="Links">
        <DetailDrawerField label="Agent ID" value={transaction.agentId} mono />
        <DetailDrawerField label="Account ID" value={transaction.accountId} mono />
        <DetailDrawerField label="Card ID" value={transaction.cardId ?? "—"} mono />
        <DetailDrawerField label="Merchant ID" value={transaction.merchantId ?? "—"} mono />
      </DetailDrawerSection>
      <DetailDrawerSection title="Timeline">
        <DetailDrawerField label="Requested" value={formatDateTime(transaction.requestedAt)} />
        <DetailDrawerField
          label="Processed"
          value={transaction.processedAt ? formatDateTime(transaction.processedAt) : "—"}
        />
        <DetailDrawerField
          label="Settled"
          value={transaction.settledAt ? formatDateTime(transaction.settledAt) : "—"}
        />
      </DetailDrawerSection>
    </>
  );
}
