export const EventTypes = {
  AGENT_CREATED: "agent.created",
  AGENT_UPDATED: "agent.updated",
  ACCOUNT_CREATED: "account.created",
  ACCOUNT_STATUS_CHANGED: "account.status_changed",
  CARD_CREATED: "card.created",
  CARD_STATUS_CHANGED: "card.status_changed",
  CARD_SPENDING_TOGGLED: "card.spending_toggled",
  POLICY_CREATED: "policy.created",
  POLICY_UPDATED: "policy.updated",
  POLICY_STATUS_CHANGED: "policy.status_changed",
  POLICY_ASSIGNED: "policy.assigned",
  TRANSACTION_ATTEMPTED: "transaction.attempted",
  TRANSACTION_APPROVED: "transaction.approved",
  TRANSACTION_DECLINED: "transaction.declined",
  APPROVAL_REQUESTED: "approval.requested",
  APPROVAL_APPROVED: "approval.approved",
  APPROVAL_DECLINED: "approval.declined",
  AUDIT_LOG_CREATED: "audit_log.created",
} as const;

export type EventType = (typeof EventTypes)[keyof typeof EventTypes];

export type EventPayloadMap = {
  [EventTypes.AGENT_CREATED]: { agentId: string; name?: string };
  [EventTypes.AGENT_UPDATED]: { agentId: string; name?: string };
  [EventTypes.ACCOUNT_CREATED]: { accountId: string; agentId: string; currency: string };
  [EventTypes.ACCOUNT_STATUS_CHANGED]: { accountId: string; previousStatus: string; newStatus: string };
  [EventTypes.CARD_CREATED]: { cardId: string; agentId: string; accountId: string };
  [EventTypes.CARD_STATUS_CHANGED]: { cardId: string; previousStatus: string; newStatus: string };
  [EventTypes.CARD_SPENDING_TOGGLED]: { cardId: string; spendingEnabled: boolean };
  [EventTypes.POLICY_CREATED]: { policyId: string; type: string };
  [EventTypes.POLICY_UPDATED]: { policyId: string };
  [EventTypes.POLICY_STATUS_CHANGED]: { policyId: string; previousStatus: string; newStatus: string };
  [EventTypes.POLICY_ASSIGNED]: { assignmentId: string; policyId: string; targetType: string; targetId: string };
  [EventTypes.TRANSACTION_ATTEMPTED]: { transactionId: string; amount: number };
  [EventTypes.TRANSACTION_APPROVED]: { transactionId: string };
  [EventTypes.TRANSACTION_DECLINED]: { transactionId: string; reason?: string };
  [EventTypes.APPROVAL_REQUESTED]: { approvalId: string; amount?: number };
  [EventTypes.APPROVAL_APPROVED]: { approvalId: string; transactionId: string };
  [EventTypes.APPROVAL_DECLINED]: { approvalId: string; transactionId: string; reason?: string };
  [EventTypes.AUDIT_LOG_CREATED]: { logId: string; action: string };
};
