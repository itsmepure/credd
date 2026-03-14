import { eventBus } from "../../core/events/index.js";
import { EventTypes } from "../../core/events/eventTypes.js";

export const approvalEvents = {
  emitApproved(approvalId: string, transactionId: string): void {
    eventBus.publish(EventTypes.APPROVAL_APPROVED, { approvalId, transactionId });
  },

  emitDeclined(approvalId: string, transactionId: string, reason?: string): void {
    eventBus.publish(EventTypes.APPROVAL_DECLINED, {
      approvalId,
      transactionId,
      reason,
    });
  },

  emitTransactionApproved(transactionId: string): void {
    eventBus.publish(EventTypes.TRANSACTION_APPROVED, { transactionId });
  },

  emitTransactionDeclined(transactionId: string, reason?: string): void {
    eventBus.publish(EventTypes.TRANSACTION_DECLINED, { transactionId, reason });
  },
};
