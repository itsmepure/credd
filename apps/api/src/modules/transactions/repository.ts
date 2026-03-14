import { prisma } from "../../lib/prisma.js";
import type { Transaction, ApprovalRequest, PolicyWithPriority } from "./types.js";

function toTransaction(row: {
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
  decision: string;
  approvalStatus: string;
  requestedAt: Date;
  processedAt: Date | null;
  settledAt: Date | null;
  declinedReason: string | null;
  metadataJson: unknown;
  createdAt: Date;
  updatedAt: Date;
}): Transaction {
  return {
    id: row.id,
    agentId: row.agentId,
    accountId: row.accountId,
    cardId: row.cardId,
    merchantId: row.merchantId,
    transactionRef: row.transactionRef,
    direction: row.direction as Transaction["direction"],
    amountMinor: row.amountMinor,
    currency: row.currency,
    status: row.status as Transaction["status"],
    decision: row.decision as Transaction["decision"],
    approvalStatus: row.approvalStatus as Transaction["approvalStatus"],
    requestedAt: row.requestedAt.toISOString(),
    processedAt: row.processedAt?.toISOString() ?? null,
    settledAt: row.settledAt?.toISOString() ?? null,
    declinedReason: row.declinedReason,
    metadataJson:
      row.metadataJson != null && typeof row.metadataJson === "object"
        ? (row.metadataJson as object)
        : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toApprovalRequest(row: {
  id: string;
  transactionId: string;
  status: string;
  requestedByType: string;
  requestedReason: string | null;
  reviewerId: string | null;
  reviewedAt: Date | null;
  decisionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}): ApprovalRequest {
  return {
    id: row.id,
    transactionId: row.transactionId,
    status: row.status,
    requestedByType: row.requestedByType,
    requestedReason: row.requestedReason,
    reviewerId: row.reviewerId,
    reviewedAt: row.reviewedAt?.toISOString() ?? null,
    decisionReason: row.decisionReason,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const transactionsRepository = {
  async createTransaction(data: {
    agentId: string;
    accountId: string;
    cardId: string | null;
    merchantId: string | null;
    direction: string;
    amountMinor: number;
    currency: string;
    status: string;
    decision: string;
    approvalStatus: string;
    declinedReason?: string | null;
    processedAt?: Date | null;
    metadataJson?: object | null;
  }): Promise<Transaction> {
    const row = await prisma.transaction.create({
      data: {
        agentId: data.agentId,
        accountId: data.accountId,
        cardId: data.cardId,
        merchantId: data.merchantId,
        direction: data.direction as "DEBIT" | "CREDIT",
        amountMinor: data.amountMinor,
        currency: data.currency,
        status: data.status as "attempted" | "pending" | "approved" | "declined" | "settled" | "reversed",
        decision: data.decision as "ALLOW" | "DENY" | "REVIEW" | "NONE",
        approvalStatus: data.approvalStatus as "NOT_REQUIRED" | "PENDING" | "APPROVED" | "DECLINED",
        declinedReason: data.declinedReason ?? null,
        processedAt: data.processedAt ?? null,
        metadataJson: data.metadataJson ?? undefined,
      },
    });
    return toTransaction(row);
  },

  async getTransactionById(id: string): Promise<Transaction | null> {
    const row = await prisma.transaction.findUnique({
      where: { id },
    });
    return row ? toTransaction(row) : null;
  },

  async listTransactions(limit: number = 100): Promise<Transaction[]> {
    const rows = await prisma.transaction.findMany({
      orderBy: { requestedAt: "desc" },
      take: limit,
    });
    return rows.map(toTransaction);
  },

  async listTransactionsByAccount(
    accountId: string,
    limit: number = 100
  ): Promise<Transaction[]> {
    const rows = await prisma.transaction.findMany({
      where: { accountId },
      orderBy: { requestedAt: "desc" },
      take: limit,
    });
    return rows.map(toTransaction);
  },

  async listTransactionsByAgent(
    agentId: string,
    limit: number = 100
  ): Promise<Transaction[]> {
    const rows = await prisma.transaction.findMany({
      where: { agentId },
      orderBy: { requestedAt: "desc" },
      take: limit,
    });
    return rows.map(toTransaction);
  },

  async createApprovalRequest(data: {
    transactionId: string;
    requestedByType: string;
    requestedReason: string | null;
  }): Promise<ApprovalRequest> {
    const row = await prisma.approvalRequest.create({
      data: {
        transactionId: data.transactionId,
        requestedByType: data.requestedByType,
        requestedReason: data.requestedReason,
        status: "PENDING",
      },
    });
    return toApprovalRequest(row);
  },

  async listPoliciesForTransactionContext(
    agentId: string,
    accountId: string,
    cardId: string | null
  ): Promise<PolicyWithPriority[]> {
    const conditions: Array<{ targetType: "AGENT" | "ACCOUNT" | "CARD"; targetId: string }> = [
      { targetType: "AGENT", targetId: agentId },
      { targetType: "ACCOUNT", targetId: accountId },
    ];
    if (cardId) {
      conditions.push({ targetType: "CARD", targetId: cardId });
    }
    const assignments = await prisma.policyAssignment.findMany({
      where: { OR: conditions },
      include: { policy: true },
      orderBy: { priority: "asc" },
    });
    const active = assignments.filter((a) => a.policy.status === "active");
    return active.map((a) => ({
      id: a.policy.id,
      name: a.policy.name,
      type: a.policy.type,
      configJson:
        a.policy.configJson != null && typeof a.policy.configJson === "object"
          ? (a.policy.configJson as object)
          : {},
      priority: a.priority,
    }));
  },
};
