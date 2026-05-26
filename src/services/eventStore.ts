import { Effect, Context, Layer } from "effect";
import { Persistence } from "./persistence.js";

export type Event = { id: number; payload: string };

export class EventStore extends Context.Tag("EventStore")<
  EventStore,
  {
    add: (payload: string) => Effect.Effect<void>;
    getAll: () => Effect.Effect<Event[]>;
  }
>() {}

export const EventStoreLayer = Layer.effect(
  EventStore,
  Effect.gen(function* () {
    const persistence = yield* Persistence;

    return {
      add: (payload: string) =>
        Effect.sync(() => {
          persistence.run(`INSERT INTO events (payload) VALUES (?)`, [payload]);
        }),
      getAll: () =>
        Effect.sync(() =>
          persistence.all<Event>(`SELECT id, payload FROM events ORDER BY id`),
        ),
    };
  }),
);
