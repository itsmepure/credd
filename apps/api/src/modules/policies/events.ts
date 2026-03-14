import { eventBus } from "../../core/events/index.js";
import { EventTypes } from "../../core/events/eventTypes.js";

export const policyEvents = {
  emitCreated(policyId: string, type: string): void {
    eventBus.publish(EventTypes.POLICY_CREATED, { policyId, type });
  },

  emitUpdated(policyId: string): void {
    eventBus.publish(EventTypes.POLICY_UPDATED, { policyId });
  },

  emitStatusChanged(
    policyId: string,
    previousStatus: string,
    newStatus: string
  ): void {
    eventBus.publish(EventTypes.POLICY_STATUS_CHANGED, {
      policyId,
      previousStatus,
      newStatus,
    });
  },

  emitAssigned(
    assignmentId: string,
    policyId: string,
    targetType: string,
    targetId: string
  ): void {
    eventBus.publish(EventTypes.POLICY_ASSIGNED, {
      assignmentId,
      policyId,
      targetType,
      targetId,
    });
  },
};
