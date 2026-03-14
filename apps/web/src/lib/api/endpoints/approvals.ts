import { apiGet, apiPost } from "../client";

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

export interface ApproveApprovalBody {
  reviewerId: string;
  decisionReason?: string;
}

export interface DeclineApprovalBody {
  reviewerId: string;
  decisionReason: string;
}

export interface ApprovalDecisionResult {
  approval: ApprovalRequest;
  transaction: { id: string; decision: string; status: string; approvalStatus: string; [key: string]: unknown };
}

export const approvalsApi = {
  list: (status?: string) =>
    apiGet<ApprovalRequest[]>(`/api/v1/approvals${status ? `?status=${status}` : ""}`),
  getById: (id: string) => apiGet<ApprovalRequest>(`/api/v1/approvals/${id}`),
  getByTransactionId: (transactionId: string) =>
    apiGet<ApprovalRequest>(`/api/v1/transactions/${transactionId}/approval`),
  approve: (id: string, body: ApproveApprovalBody) =>
    apiPost<ApprovalDecisionResult>(`/api/v1/approvals/${id}/approve`, body),
  decline: (id: string, body: DeclineApprovalBody) =>
    apiPost<ApprovalDecisionResult>(`/api/v1/approvals/${id}/decline`, body),
};
