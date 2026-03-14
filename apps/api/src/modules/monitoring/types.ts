export interface MonitoringOverview {
  totalAgents: number;
  activeAgents: number;
  totalAccounts: number;
  activeAccounts: number;
  totalCards: number;
  activeCards: number;
  totalPolicies: number;
  activePolicies: number;
  totalTransactions: number;
  pendingApprovals: number;
}

export interface TransactionSummary {
  totalTransactions: number;
  approvedTransactions: number;
  declinedTransactions: number;
  pendingTransactions: number;
  reviewPendingTransactions: number;
}

export interface ApprovalsSummary {
  totalApprovalRequests: number;
  pendingApprovalRequests: number;
  approvedApprovalRequests: number;
  declinedApprovalRequests: number;
}

export interface AgentActivityItem {
  agentId: string;
  agentName: string;
  status: string;
  accountCount: number;
  cardCount: number;
  transactionCount: number;
}

export interface RecentActivityItem {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  actorType: string;
  actorId: string | null;
  createdAt: string;
  payloadJson: object | null;
}
