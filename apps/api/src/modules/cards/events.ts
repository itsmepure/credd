import { eventBus } from "../../core/events/index.js";
import { EventTypes } from "../../core/events/eventTypes.js";

export const cardEvents = {
  emitCreated(cardId: string, agentId: string, accountId: string): void {
    eventBus.publish(EventTypes.CARD_CREATED, { cardId, agentId, accountId });
  },

  emitStatusChanged(
    cardId: string,
    previousStatus: string,
    newStatus: string
  ): void {
    eventBus.publish(EventTypes.CARD_STATUS_CHANGED, {
      cardId,
      previousStatus,
      newStatus,
    });
  },

  emitSpendingToggled(cardId: string, spendingEnabled: boolean): void {
    eventBus.publish(EventTypes.CARD_SPENDING_TOGGLED, {
      cardId,
      spendingEnabled,
    });
  },
};
