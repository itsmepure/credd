import { apiGet, apiPost } from "../client";

export type TransactionDecision = "ALLOW" | "DENY" | "REVIEW" | "NONE";
export type ApprovalStatus = "NOT_REQUIRED" | "PENDING" | "APPROVED" | "DECLINED";

export interface Transaction {
  id: string;
  agentId: string;
  accountId: string;
  cardId: string | null;
  merchantId: string | null;
  transactionRef: string | null;
  direction: string;
  amountMinor: number;
  currency: string;
  status: string;
  decision: TransactionDecision;
  approvalStatus: ApprovalStatus;
  requestedAt: string;
  processedAt: string | null;
  settledAt: string | null;
  declinedReason: string | null;
  metadataJson: object | null;
  createdAt: string;
  updatedAt: string;
}

export interface AttemptTransactionBody {
  agentId: string;
  accountId: string;
  cardId?: string;
  merchantId?: string;
  amountMinor: number;
  currency: string;
  direction: "DEBIT" | "CREDIT";
  transactionRef?: string;
}

export const transactionsApi = {
  list: (limit?: number) =>
    apiGet<Transaction[]>(`/api/v1/transactions${limit != null ? `?limit=${limit}` : ""}`),
  getById: (id: string) => apiGet<Transaction>(`/api/v1/transactions/${id}`),
  listByAccount: (accountId: string, limit?: number) =>
    apiGet<Transaction[]>(`/api/v1/accounts/${accountId}/transactions${limit != null ? `?limit=${limit}` : ""}`),
  listByAgent: (agentId: string, limit?: number) =>
    apiGet<Transaction[]>(`/api/v1/agents/${agentId}/transactions${limit != null ? `?limit=${limit}` : ""}`),
  attempt: (body: AttemptTransactionBody) =>
    apiPost<{ transaction: Transaction }>("/api/v1/transactions/attempt", body),
};
