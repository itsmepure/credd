import { apiGet, apiPost, apiPatch } from "../client";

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

export interface CreateCardBody {
  agentId: string;
  accountId: string;
  last4: string;
  brand?: string;
  network?: string;
  cardRef?: string;
  metadata?: object;
}

export interface UpdateCardStatusBody {
  status: CardStatus;
}

export interface ToggleCardSpendingBody {
  spendingEnabled: boolean;
}

export const cardsApi = {
  list: () => apiGet<Card[]>("/api/v1/cards"),
  getById: (id: string) => apiGet<Card>(`/api/v1/cards/${id}`),
  listByAccount: (accountId: string) => apiGet<Card[]>(`/api/v1/accounts/${accountId}/cards`),
  create: (body: CreateCardBody) => apiPost<Card>("/api/v1/cards", body),
  updateStatus: (id: string, body: UpdateCardStatusBody) =>
    apiPatch<Card>(`/api/v1/cards/${id}/status`, body),
  toggleSpending: (id: string, body: ToggleCardSpendingBody) =>
    apiPatch<Card>(`/api/v1/cards/${id}/spending`, body),
};
