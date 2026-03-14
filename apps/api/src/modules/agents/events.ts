import { eventBus } from "../../core/events/index.js";
import { EventTypes } from "../../core/events/eventTypes.js";

export const agentEvents = {
  emitCreated(agentId: string, name?: string): void {
    eventBus.publish(EventTypes.AGENT_CREATED, { agentId, name });
  },

  emitUpdated(agentId: string, name?: string): void {
    eventBus.publish(EventTypes.AGENT_UPDATED, { agentId, name });
  },
};
