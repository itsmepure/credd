import { StatusBadge } from "./status-badge";

export type ApprovalStatus = "NONE" | "NOT_REQUIRED" | "PENDING" | "APPROVED" | "DECLINED";

const variantMap: Record<ApprovalStatus, "neutral" | "pending" | "success" | "danger"> = {
  NONE: "neutral",
  NOT_REQUIRED: "neutral",
  PENDING: "pending",
  APPROVED: "success",
  DECLINED: "danger",
};

export interface ApprovalStatusBadgeProps {
  status: ApprovalStatus;
}

export function ApprovalStatusBadge({ status }: ApprovalStatusBadgeProps) {
  return <StatusBadge variant={variantMap[status]}>{status}</StatusBadge>;
}
