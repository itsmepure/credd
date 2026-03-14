"use client";

import Link from "next/link";
import { DetailDrawerSection, DetailDrawerField } from "@/components/ui/detail-drawer";
import { StatusBadge, Button } from "@/components/ui";
import { formatDateTime } from "@/lib/formatters";
import type { ApprovalRequest } from "@/lib/api/endpoints/approvals";

export interface ApprovalDrawerContentProps {
  approval: ApprovalRequest;
  onApprove?: () => void;
  onDecline?: () => void;
}

function ApprovalStatusBadge({ status }: { status: ApprovalRequest["status"] }) {
  const variant = status === "PENDING" ? "pending" : status === "APPROVED" ? "success" : "danger";
  return <StatusBadge variant={variant}>{status}</StatusBadge>;
}

export function ApprovalDrawerContent({ approval, onApprove, onDecline }: ApprovalDrawerContentProps) {
  return (
    <>
      <DetailDrawerSection title="Request">
        <DetailDrawerField label="Approval ID" value={approval.id} mono />
        <DetailDrawerField label="Status" value={<ApprovalStatusBadge status={approval.status} />} />
        <DetailDrawerField label="Requested by" value={approval.requestedByType} />
        <DetailDrawerField label="Requested reason" value={approval.requestedReason ?? "—"} />
      </DetailDrawerSection>
      <DetailDrawerSection title="Transaction">
        <DetailDrawerField
          label="Transaction ID"
          value={
            <Link
              href={`/transactions?highlight=${approval.transactionId}`}
              className="font-mono text-xs text-accent-primary hover:text-accent-primary-hover break-all"
            >
              {approval.transactionId}
            </Link>
          }
        />
      </DetailDrawerSection>
      <DetailDrawerSection title="Review">
        <DetailDrawerField label="Reviewer ID" value={approval.reviewerId ?? "—"} mono />
        <DetailDrawerField label="Decision reason" value={approval.decisionReason ?? "—"} />
        <DetailDrawerField label="Requested at" value={formatDateTime(approval.createdAt)} />
        <DetailDrawerField
          label="Reviewed at"
          value={approval.reviewedAt ? formatDateTime(approval.reviewedAt) : "—"}
        />
      </DetailDrawerSection>
      {approval.status === "PENDING" && (onApprove || onDecline) && (
        <div className="border-t border-border px-5 py-4 flex flex-wrap gap-2">
          {onApprove && (
            <Button variant="primary" onClick={onApprove}>
              Approve
            </Button>
          )}
          {onDecline && (
            <Button variant="secondary" onClick={onDecline}>
              Decline
            </Button>
          )}
        </div>
      )}
    </>
  );
}
