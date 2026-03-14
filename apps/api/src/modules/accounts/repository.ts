import { prisma } from "../../lib/prisma.js";
import type { Account, CreateAccountInput, UpdateAccountStatusInput } from "./types.js";

const VALID_STATUSES = ["active", "frozen", "closed"] as const;

function toAccount(row: {
  id: string;
  agentId: string;
  name: string;
  accountRef: string | null;
  currency: string;
  status: string;
  balanceMinor: number;
  availableBalanceMinor: number;
  metadataJson: unknown;
  createdAt: Date;
  updatedAt: Date;
}): Account {
  return {
    id: row.id,
    agentId: row.agentId,
    name: row.name,
    accountRef: row.accountRef,
    currency: row.currency,
    status: row.status as Account["status"],
    balanceMinor: row.balanceMinor,
    availableBalanceMinor: row.availableBalanceMinor,
    metadataJson: row.metadataJson != null && typeof row.metadataJson === "object" ? row.metadataJson as object : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const accountsRepository = {
  async createAccount(input: CreateAccountInput): Promise<Account> {
    const row = await prisma.account.create({
      data: {
        agentId: input.agentId,
        name: input.name,
        currency: input.currency,
        accountRef: input.accountRef ?? null,
        status: "active",
        balanceMinor: 0,
        availableBalanceMinor: 0,
        metadataJson: input.metadata ?? undefined,
      },
    });
    return toAccount(row);
  },

  async getAccountById(id: string): Promise<Account | null> {
    const row = await prisma.account.findUnique({
      where: { id },
    });
    return row ? toAccount(row) : null;
  },

  async listAccounts(): Promise<Account[]> {
    const rows = await prisma.account.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toAccount);
  },

  async listAccountsByAgent(agentId: string): Promise<Account[]> {
    const rows = await prisma.account.findMany({
      where: { agentId },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toAccount);
  },

  async updateAccountStatus(
    id: string,
    input: UpdateAccountStatusInput
  ): Promise<Account> {
    const status = input.status as (typeof VALID_STATUSES)[number];
    const row = await prisma.account.update({
      where: { id },
      data: { status },
    });
    return toAccount(row);
  },
};
