export type TransactionDirection = "DEBIT" | "CREDIT";
export type TransactionStatus =
  | "attempted"
  | "pending"
  | "approved"
  | "declined"
  | "settled"
  | "reversed";
export type TransactionDecision = "ALLOW" | "DENY" | "REVIEW" | "NONE";
export type ApprovalStatus = "NOT_REQUIRED" | "PENDING" | "APPROVED" | "DECLINED";

export interface Transaction {
  id: string;
  agentId: string;
  accountId: string;
  cardId: string | null;
  merchantId: string | null;
  transactionRef: string | null;
  direction: TransactionDirection;
  amountMinor: number;
  currency: string;
  status: TransactionStatus;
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

export interface ApprovalRequest {
  id: string;
  transactionId: string;
  status: string;
  requestedByType: string;
  requestedReason: string | null;
  reviewerId: string | null;
  reviewedAt: string | null;
  decisionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionAttemptInput {
  agentId: string;
  accountId: string;
  cardId?: string;
  merchantId?: string;
  amountMinor: number;
  currency: string;
  direction: TransactionDirection;
  metadata?: object;
}

export type PolicyOutcome = "ALLOW" | "DENY" | "REVIEW";

export interface MatchedPolicy {
  policyId: string;
  policyType: string;
  outcome: PolicyOutcome;
}

export interface TransactionDecisionResult {
  result: "ALLOW" | "DENY" | "REVIEW";
  reason: string;
  matchedPolicies: MatchedPolicy[];
}

export interface PolicyWithPriority {
  id: string;
  name: string;
  type: string;
  configJson: object;
  priority: number;
}
