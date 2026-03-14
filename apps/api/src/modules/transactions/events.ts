import { eventBus } from "../../core/events/index.js";
import { EventTypes } from "../../core/events/eventTypes.js";

export const transactionEvents = {
  emitAttempted(transactionId: string, amount: number): void {
    eventBus.publish(EventTypes.TRANSACTION_ATTEMPTED, { transactionId, amount });
  },

  emitApproved(transactionId: string): void {
    eventBus.publish(EventTypes.TRANSACTION_APPROVED, { transactionId });
  },

  emitDeclined(transactionId: string, reason?: string): void {
    eventBus.publish(EventTypes.TRANSACTION_DECLINED, { transactionId, reason });
  },

  emitApprovalRequested(approvalId: string, amount?: number): void {
    eventBus.publish(EventTypes.APPROVAL_REQUESTED, { approvalId, amount });
  },
};
