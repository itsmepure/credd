import type { EventType, EventPayloadMap } from "./eventTypes.js";

type Listener<T extends EventType> = (payload: EventPayloadMap[T]) => void | Promise<void>;

const listeners = new Map<EventType, Set<Listener<EventType>>>();

export const eventBus = {
  publish<T extends EventType>(event: T, payload: EventPayloadMap[T]): void {
    const set = listeners.get(event);
    if (set) {
      for (const fn of set) {
        void Promise.resolve(fn(payload as EventPayloadMap[EventType])).catch(() => {});
      }
    }
  },

  subscribe<T extends EventType>(event: T, listener: Listener<T>): () => void {
    let set = listeners.get(event);
    if (!set) {
      set = new Set();
      listeners.set(event, set as Set<Listener<EventType>>);
    }
    set.add(listener as Listener<EventType>);
    return () => set.delete(listener as Listener<EventType>);
  },
};
