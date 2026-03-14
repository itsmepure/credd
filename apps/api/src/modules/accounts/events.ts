import { eventBus } from "../../core/events/index.js";
import { EventTypes } from "../../core/events/eventTypes.js";

export const accountEvents = {
  emitCreated(accountId: string, agentId: string, currency: string): void {
    eventBus.publish(EventTypes.ACCOUNT_CREATED, { accountId, agentId, currency });
  },

  emitStatusChanged(
    accountId: string,
    previousStatus: string,
    newStatus: string
  ): void {
    eventBus.publish(EventTypes.ACCOUNT_STATUS_CHANGED, {
      accountId,
      previousStatus,
      newStatus,
    });
  },
};
