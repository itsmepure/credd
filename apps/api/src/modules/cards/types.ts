export type CardStatus = "active" | "frozen" | "terminated";

export interface Card {
  id: string;
  agentId: string;
  accountId: string;
  cardRef: string | null;
  last4: string | null;
  brand: string | null;
  network: string | null;
  status: CardStatus;
  spendingEnabled: boolean;
  metadataJson: object | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCardInput {
  agentId: string;
  accountId: string;
  last4: string;
  brand?: string;
  network?: string;
  cardRef?: string;
  metadata?: object;
}

export interface UpdateCardStatusInput {
  status: CardStatus;
}

export interface ToggleCardSpendingInput {
  spendingEnabled: boolean;
}
