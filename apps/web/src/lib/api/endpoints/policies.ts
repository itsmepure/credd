import { apiGet, apiPost, apiPatch } from "../client";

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

export interface CreatePolicyBody {
  name: string;
  type: PolicyType;
  description?: string;
  config: object;
}

export interface UpdatePolicyStatusBody {
  status: PolicyStatus;
}

export const policiesApi = {
  list: () => apiGet<Policy[]>("/api/v1/policies"),
  getById: (id: string) => apiGet<Policy>(`/api/v1/policies/${id}`),
  create: (body: CreatePolicyBody) => apiPost<Policy>("/api/v1/policies", body),
  updateStatus: (id: string, body: UpdatePolicyStatusBody) =>
    apiPatch<Policy>(`/api/v1/policies/${id}/status`, body),
  listAssignments: () => apiGet<PolicyAssignment[]>("/api/v1/policy-assignments"),
  createAssignment: (body: { policyId: string; targetType: PolicyTargetType; targetId: string; priority?: number }) =>
    apiPost<PolicyAssignment>("/api/v1/policy-assignments", body),
};
