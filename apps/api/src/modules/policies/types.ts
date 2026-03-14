export type PolicyType =
  | "SPEND_LIMIT"
  | "MERCHANT_ALLOWLIST"
  | "MERCHANT_BLOCKLIST"
  | "APPROVAL_REQUIRED"
  | "TIME_WINDOW";

export type PolicyStatus = "active" | "disabled";

export type PolicyTargetType = "AGENT" | "ACCOUNT" | "CARD";

export interface Policy {
  id: string;
  name: string;
  type: PolicyType;
  status: PolicyStatus;
  description: string | null;
  configJson: object;
  createdAt: string;
  updatedAt: string;
}

export interface PolicyAssignment {
  id: string;
  policyId: string;
  targetType: PolicyTargetType;
  targetId: string;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePolicyInput {
  name: string;
  type: PolicyType;
  description?: string;
  config: object;
}

export interface UpdatePolicyStatusInput {
  status: PolicyStatus;
}

export interface CreatePolicyAssignmentInput {
  policyId: string;
  targetType: PolicyTargetType;
  targetId: string;
  priority?: number;
}
