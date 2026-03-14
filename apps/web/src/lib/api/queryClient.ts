import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const queryKeys = {
  monitoring: {
    overview: ["monitoring", "overview"] as const,
    transactionsSummary: ["monitoring", "transactionsSummary"] as const,
    approvalsSummary: ["monitoring", "approvalsSummary"] as const,
    agentsActivity: ["monitoring", "agentsActivity"] as const,
    recentActivity: ["monitoring", "recentActivity"] as const,
  },
  agents: {
    all: ["agents"] as const,
    detail: (id: string) => ["agents", id] as const,
  },
  accounts: {
    all: ["accounts"] as const,
    detail: (id: string) => ["accounts", id] as const,
    byAgent: (agentId: string) => ["accounts", "agent", agentId] as const,
  },
  cards: {
    all: ["cards"] as const,
    detail: (id: string) => ["cards", id] as const,
    byAccount: (accountId: string) => ["cards", "account", accountId] as const,
  },
  policies: {
    all: ["policies"] as const,
    detail: (id: string) => ["policies", id] as const,
    assignments: ["policyAssignments"] as const,
  },
  transactions: {
    all: ["transactions"] as const,
    detail: (id: string) => ["transactions", id] as const,
    byAccount: (accountId: string) => ["transactions", "account", accountId] as const,
    byAgent: (agentId: string) => ["transactions", "agent", agentId] as const,
  },
  approvals: {
    all: ["approvals"] as const,
    detail: (id: string) => ["approvals", id] as const,
    byTransaction: (transactionId: string) => ["approvals", "transaction", transactionId] as const,
  },
  auditLogs: {
    all: (params?: { entityType?: string; entityId?: string; action?: string; limit?: number }) =>
      ["auditLogs", params ?? {}] as const,
    detail: (id: string) => ["auditLogs", id] as const,
    byEntity: (entityType: string, entityId: string) => ["auditLogs", "entity", entityType, entityId] as const,
  },
};
