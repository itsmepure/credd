import { prisma } from "../../lib/prisma.js";
import type { ApprovalRequest, ApproveApprovalInput, DeclineApprovalInput } from "./types.js";
import type { Transaction } from "../transactions/types.js";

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
    status: row.status as ApprovalRequest["status"],
    requestedByType: row.requestedByType,
    requestedReason: row.requestedReason,
    reviewerId: row.reviewerId,
    reviewedAt: row.reviewedAt?.toISOString() ?? null,
    decisionReason: row.decisionReason,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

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

export const approvalsRepository = {
  async getApprovalById(id: string): Promise<ApprovalRequest | null> {
    const row = await prisma.approvalRequest.findUnique({
      where: { id },
    });
    return row ? toApprovalRequest(row) : null;
  },

  async listApprovals(status?: string): Promise<ApprovalRequest[]> {
    const rows = await prisma.approvalRequest.findMany({
      where: status ? { status: status as "PENDING" | "APPROVED" | "DECLINED" | "EXPIRED" } : undefined,
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toApprovalRequest);
  },

  async getApprovalByTransactionId(transactionId: string): Promise<ApprovalRequest | null> {
    const row = await prisma.approvalRequest.findUnique({
      where: { transactionId },
    });
    return row ? toApprovalRequest(row) : null;
  },

  async getTransactionById(id: string): Promise<Transaction | null> {
    const row = await prisma.transaction.findUnique({
      where: { id },
    });
    return row ? toTransaction(row) : null;
  },

  async approveApprovalRequest(
    id: string,
    input: ApproveApprovalInput
  ): Promise<{ approval: ApprovalRequest; transaction: Transaction }> {
    const now = new Date();
    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.approvalRequest.updateMany({
        where: { id, status: "PENDING" },
        data: {
          status: "APPROVED",
          reviewerId: input.reviewerId,
          reviewedAt: now,
          decisionReason: input.decisionReason ?? null,
        },
      });
      if (updated.count === 0) {
        const current = await tx.approvalRequest.findUnique({ where: { id } });
        throw new Error(current ? `Approval request is already ${current.status}` : "Approval request not found");
      }
      const approval = await tx.approvalRequest.findUniqueOrThrow({ where: { id } });
      const transaction = await tx.transaction.update({
        where: { id: approval.transactionId },
        data: {
          approvalStatus: "APPROVED",
          status: "approved",
          decision: "ALLOW",
          processedAt: now,
        },
      });
      return { approval, transaction };
    });
    return {
      approval: toApprovalRequest(result.approval),
      transaction: toTransaction(result.transaction),
    };
  },

  async declineApprovalRequest(
    id: string,
    input: DeclineApprovalInput
  ): Promise<{ approval: ApprovalRequest; transaction: Transaction }> {
    const now = new Date();
    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.approvalRequest.updateMany({
        where: { id, status: "PENDING" },
        data: {
          status: "DECLINED",
          reviewerId: input.reviewerId,
          reviewedAt: now,
          decisionReason: input.decisionReason,
        },
      });
      if (updated.count === 0) {
        const current = await tx.approvalRequest.findUnique({ where: { id } });
        throw new Error(current ? `Approval request is already ${current.status}` : "Approval request not found");
      }
      const approval = await tx.approvalRequest.findUniqueOrThrow({ where: { id } });
      const transaction = await tx.transaction.update({
        where: { id: approval.transactionId },
        data: {
          approvalStatus: "DECLINED",
          status: "declined",
          decision: "DENY",
          declinedReason: input.decisionReason,
          processedAt: now,
        },
      });
      return { approval, transaction };
    });
    return {
      approval: toApprovalRequest(result.approval),
      transaction: toTransaction(result.transaction),
    };
  },
};
