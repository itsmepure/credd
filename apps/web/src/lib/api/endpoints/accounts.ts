import { apiGet, apiPost, apiPatch } from "../client";

export type AccountStatus = "active" | "frozen" | "closed";

export interface Account {
  id: string;
  agentId: string;
  name: string;
  accountRef: string | null;
  currency: string;
  status: AccountStatus;
  balanceMinor: number;
  availableBalanceMinor: number;
  metadataJson: object | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccountBody {
  agentId: string;
  name: string;
  currency: string;
  accountRef?: string;
  metadata?: object;
}

export interface UpdateAccountStatusBody {
  status: AccountStatus;
}

export const accountsApi = {
  list: () => apiGet<Account[]>("/api/v1/accounts"),
  getById: (id: string) => apiGet<Account>(`/api/v1/accounts/${id}`),
  listByAgent: (agentId: string) => apiGet<Account[]>(`/api/v1/agents/${agentId}/accounts`),
  create: (body: CreateAccountBody) => apiPost<Account>("/api/v1/accounts", body),
  updateStatus: (id: string, body: UpdateAccountStatusBody) =>
    apiPatch<Account>(`/api/v1/accounts/${id}/status`, body),
};
