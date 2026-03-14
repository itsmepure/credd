import { prisma } from "../../lib/prisma.js";
import type {
  Card,
  CreateCardInput,
  UpdateCardStatusInput,
  ToggleCardSpendingInput,
} from "./types.js";

const VALID_STATUSES = ["active", "frozen", "terminated"] as const;

function toCard(row: {
  id: string;
  agentId: string;
  accountId: string;
  cardRef: string | null;
  last4: string | null;
  brand: string | null;
  network: string | null;
  status: string;
  spendingEnabled: boolean;
  metadataJson: unknown;
  createdAt: Date;
  updatedAt: Date;
}): Card {
  return {
    id: row.id,
    agentId: row.agentId,
    accountId: row.accountId,
    cardRef: row.cardRef,
    last4: row.last4,
    brand: row.brand,
    network: row.network,
    status: row.status as Card["status"],
    spendingEnabled: row.spendingEnabled,
    metadataJson:
      row.metadataJson != null && typeof row.metadataJson === "object"
        ? (row.metadataJson as object)
        : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const cardsRepository = {
  async createCard(input: CreateCardInput): Promise<Card> {
    const row = await prisma.card.create({
      data: {
        agentId: input.agentId,
        accountId: input.accountId,
        last4: input.last4,
        brand: input.brand ?? null,
        network: input.network ?? null,
        cardRef: input.cardRef ?? null,
        status: "active",
        spendingEnabled: true,
        metadataJson: input.metadata ?? undefined,
      },
    });
    return toCard(row);
  },

  async getCardById(id: string): Promise<Card | null> {
    const row = await prisma.card.findUnique({
      where: { id },
    });
    return row ? toCard(row) : null;
  },

  async listCards(): Promise<Card[]> {
    const rows = await prisma.card.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toCard);
  },

  async listCardsByAccount(accountId: string): Promise<Card[]> {
    const rows = await prisma.card.findMany({
      where: { accountId },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toCard);
  },

  async updateCardStatus(id: string, input: UpdateCardStatusInput): Promise<Card> {
    const status = input.status as (typeof VALID_STATUSES)[number];
    const row = await prisma.card.update({
      where: { id },
      data: { status },
    });
    return toCard(row);
  },

  async updateSpendingEnabled(
    id: string,
    input: ToggleCardSpendingInput
  ): Promise<Card> {
    const row = await prisma.card.update({
      where: { id },
      data: { spendingEnabled: input.spendingEnabled },
    });
    return toCard(row);
  },
};
