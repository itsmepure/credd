"use client";

import { DetailDrawerSection, DetailDrawerField } from "@/components/ui/detail-drawer";
import { StatusBadge } from "@/components/ui";
import { formatMinorToCurrency, formatDate } from "@/lib/formatters";
import type { Account } from "@/lib/api/endpoints/accounts";

export interface AccountDrawerContentProps {
  account: Account;
}

function AccountStatusBadge({ status }: { status: Account["status"] }) {
  const variant = status === "active" ? "success" : status === "frozen" ? "warning" : "neutral";
  return <StatusBadge variant={variant}>{status}</StatusBadge>;
}

export function AccountDrawerContent({ account }: AccountDrawerContentProps) {
  return (
    <>
      <DetailDrawerSection title="Account">
        <DetailDrawerField label="Name" value={account.name} />
        <DetailDrawerField label="Status" value={<AccountStatusBadge status={account.status} />} />
        <DetailDrawerField label="Account ref" value={account.accountRef ?? "—"} mono />
        <DetailDrawerField label="ID" value={account.id} mono />
      </DetailDrawerSection>
      <DetailDrawerSection title="Balances">
        <DetailDrawerField
          label="Balance"
          value={formatMinorToCurrency(account.balanceMinor, account.currency)}
        />
        <DetailDrawerField
          label="Available"
          value={formatMinorToCurrency(account.availableBalanceMinor, account.currency)}
        />
        <DetailDrawerField label="Currency" value={account.currency} mono />
      </DetailDrawerSection>
      <DetailDrawerSection title="Links & timeline">
        <DetailDrawerField label="Agent ID" value={account.agentId} mono />
        <DetailDrawerField label="Updated" value={formatDate(account.updatedAt)} />
        <DetailDrawerField label="Created" value={formatDate(account.createdAt)} />
      </DetailDrawerSection>
    </>
  );
}
