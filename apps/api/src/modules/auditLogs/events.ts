import { eventBus } from "../../core/events/index.js";
import { EventTypes } from "../../core/events/eventTypes.js";
import { auditLogsService } from "./service.js";

const ACTOR_SYSTEM = "SYSTEM";

function persistAuditLog(entry: {
  entityType: string;
  entityId: string;
  action: string;
  actorType?: string;
  actorId?: string | null;
  payloadJson?: object | null;
}): void {
  void auditLogsService
    .createAuditLog({
      entityType: entry.entityType,
      entityId: entry.entityId,
      action: entry.action,
      actorType: entry.actorType ?? ACTOR_SYSTEM,
      actorId: entry.actorId ?? null,
      payloadJson: entry.payloadJson ?? null,
    })
    .catch(() => {});
}

/** Subscribe to domain events and persist audit log entries. Call once at app startup. */
export function subscribeAuditLogToEvents(): void {
  eventBus.subscribe(EventTypes.AGENT_CREATED, (p) => {
    persistAuditLog({
      entityType: "AGENT",
      entityId: p.agentId,
      action: "AGENT_CREATED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.AGENT_UPDATED, (p) => {
    persistAuditLog({
      entityType: "AGENT",
      entityId: p.agentId,
      action: "AGENT_UPDATED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.ACCOUNT_CREATED, (p) => {
    persistAuditLog({
      entityType: "ACCOUNT",
      entityId: p.accountId,
      action: "ACCOUNT_CREATED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.ACCOUNT_STATUS_CHANGED, (p) => {
    persistAuditLog({
      entityType: "ACCOUNT",
      entityId: p.accountId,
      action: "ACCOUNT_STATUS_CHANGED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.CARD_CREATED, (p) => {
    persistAuditLog({
      entityType: "CARD",
      entityId: p.cardId,
      action: "CARD_CREATED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.CARD_STATUS_CHANGED, (p) => {
    persistAuditLog({
      entityType: "CARD",
      entityId: p.cardId,
      action: "CARD_STATUS_CHANGED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.CARD_SPENDING_TOGGLED, (p) => {
    persistAuditLog({
      entityType: "CARD",
      entityId: p.cardId,
      action: "CARD_SPENDING_TOGGLED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.POLICY_CREATED, (p) => {
    persistAuditLog({
      entityType: "POLICY",
      entityId: p.policyId,
      action: "POLICY_CREATED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.POLICY_UPDATED, (p) => {
    persistAuditLog({
      entityType: "POLICY",
      entityId: p.policyId,
      action: "POLICY_UPDATED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.POLICY_STATUS_CHANGED, (p) => {
    persistAuditLog({
      entityType: "POLICY",
      entityId: p.policyId,
      action: "POLICY_STATUS_CHANGED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.POLICY_ASSIGNED, (p) => {
    persistAuditLog({
      entityType: "POLICY_ASSIGNMENT",
      entityId: p.assignmentId,
      action: "POLICY_ASSIGNED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.TRANSACTION_ATTEMPTED, (p) => {
    persistAuditLog({
      entityType: "TRANSACTION",
      entityId: p.transactionId,
      action: "TRANSACTION_ATTEMPTED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.TRANSACTION_APPROVED, (p) => {
    persistAuditLog({
      entityType: "TRANSACTION",
      entityId: p.transactionId,
      action: "TRANSACTION_APPROVED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.TRANSACTION_DECLINED, (p) => {
    persistAuditLog({
      entityType: "TRANSACTION",
      entityId: p.transactionId,
      action: "TRANSACTION_DECLINED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.APPROVAL_REQUESTED, (p) => {
    persistAuditLog({
      entityType: "APPROVAL_REQUEST",
      entityId: p.approvalId,
      action: "APPROVAL_REQUESTED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.APPROVAL_APPROVED, (p) => {
    persistAuditLog({
      entityType: "APPROVAL_REQUEST",
      entityId: p.approvalId,
      action: "APPROVAL_APPROVED",
      payloadJson: p,
    });
  });
  eventBus.subscribe(EventTypes.APPROVAL_DECLINED, (p) => {
    persistAuditLog({
      entityType: "APPROVAL_REQUEST",
      entityId: p.approvalId,
      action: "APPROVAL_DECLINED",
      payloadJson: p,
    });
  });
}
