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

export interface CreateAccountInput {
  agentId: string;
  name: string;
  currency: string;
  accountRef?: string;
  metadata?: object;
}

export interface UpdateAccountStatusInput {
  status: AccountStatus;
}
