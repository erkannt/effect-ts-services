import { Effect } from "effect";
import type { Persistence } from "./persistence.js";

export type Event = { id: number; payload: string };

export type EventStore = {
  add: (payload: string) => Effect.Effect<void>;
  getAll: () => Effect.Effect<Event[]>;
};

export const makeEventStore = (persistence: Persistence): EventStore => ({
  add: (payload) =>
    Effect.sync(() => {
      persistence.run(`INSERT INTO events (payload) VALUES (?)`, [payload]);
    }),
  getAll: () =>
    Effect.sync(() =>
      persistence.all<Event>(`SELECT id, payload FROM events ORDER BY id`),
    ),
});
