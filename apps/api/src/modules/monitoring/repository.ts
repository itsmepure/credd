import { prisma } from "../../lib/prisma.js";
import type {
  MonitoringOverview,
  TransactionSummary,
  ApprovalsSummary,
  AgentActivityItem,
  RecentActivityItem,
} from "./types.js";

export const monitoringRepository = {
  async getOverview(): Promise<MonitoringOverview> {
    const [
      totalAgents,
      activeAgents,
      totalAccounts,
      activeAccounts,
      totalCards,
      activeCards,
      totalPolicies,
      activePolicies,
      totalTransactions,
      pendingApprovals,
    ] = await Promise.all([
      prisma.agent.count(),
      prisma.agent.count({ where: { status: "active" } }),
      prisma.account.count(),
      prisma.account.count({ where: { status: "active" } }),
      prisma.card.count(),
      prisma.card.count({ where: { status: "active" } }),
      prisma.policy.count(),
      prisma.policy.count({ where: { status: "active" } }),
      prisma.transaction.count(),
      prisma.approvalRequest.count({ where: { status: "PENDING" } }),
    ]);
    return {
      totalAgents,
      activeAgents,
      totalAccounts,
      activeAccounts,
      totalCards,
      activeCards,
      totalPolicies,
      activePolicies,
      totalTransactions,
      pendingApprovals,
    };
  },

  async getTransactionSummary(): Promise<TransactionSummary> {
    const [total, approved, declined, pending, reviewPending] = await Promise.all([
      prisma.transaction.count(),
      prisma.transaction.count({ where: { status: "approved" } }),
      prisma.transaction.count({ where: { status: "declined" } }),
      prisma.transaction.count({ where: { status: "pending" } }),
      prisma.transaction.count({ where: { approvalStatus: "PENDING" } }),
    ]);
    return {
      totalTransactions: total,
      approvedTransactions: approved,
      declinedTransactions: declined,
      pendingTransactions: pending,
      reviewPendingTransactions: reviewPending,
    };
  },

  async getApprovalsSummary(): Promise<ApprovalsSummary> {
    const [total, pending, approved, declined] = await Promise.all([
      prisma.approvalRequest.count(),
      prisma.approvalRequest.count({ where: { status: "PENDING" } }),
      prisma.approvalRequest.count({ where: { status: "APPROVED" } }),
      prisma.approvalRequest.count({ where: { status: "DECLINED" } }),
    ]);
    return {
      totalApprovalRequests: total,
      pendingApprovalRequests: pending,
      approvedApprovalRequests: approved,
      declinedApprovalRequests: declined,
    };
  },

  async getAgentsActivity(): Promise<AgentActivityItem[]> {
    const agents = await prisma.agent.findMany({
      select: {
        id: true,
        name: true,
        status: true,
        _count: {
          select: {
            accounts: true,
            cards: true,
            transactions: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });
    return agents.map((a) => ({
      agentId: a.id,
      agentName: a.name,
      status: a.status,
      accountCount: a._count.accounts,
      cardCount: a._count.cards,
      transactionCount: a._count.transactions,
    }));
  },

  async getRecentActivity(limit: number): Promise<RecentActivityItem[]> {
    const rows = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return rows.map((r) => ({
      id: r.id,
      entityType: r.entityType,
      entityId: r.entityId,
      action: r.action,
      actorType: r.actorType,
      actorId: r.actorId,
      createdAt: r.createdAt.toISOString(),
      payloadJson:
        r.payloadJson != null && typeof r.payloadJson === "object"
          ? (r.payloadJson as object)
          : null,
    }));
  },
};
