export type ApprovalRequestStatus = "PENDING" | "APPROVED" | "DECLINED" | "EXPIRED";

export interface ApprovalRequest {
  id: string;
  transactionId: string;
  status: ApprovalRequestStatus;
  requestedByType: string;
  requestedReason: string | null;
  reviewerId: string | null;
  reviewedAt: string | null;
  decisionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionSummary {
  id: string;
  decision: string;
  status: string;
  approvalStatus: string;
  processedAt: string | null;
  declinedReason: string | null;
  updatedAt: string;
}

export interface ApproveApprovalInput {
  reviewerId: string;
  decisionReason?: string;
}

export interface DeclineApprovalInput {
  reviewerId: string;
  decisionReason: string;
}
