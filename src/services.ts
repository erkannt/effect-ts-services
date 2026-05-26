import { Effect, Console, Context, Layer, pipe } from "effect";
import Database from "better-sqlite3";

// --- Persistence Service ---

type Event = { id: number; payload: string };

class Persistence extends Context.Tag("Persistence")<
  Persistence,
  {
    run: (sql: string, params?: unknown[]) => void;
    all: <T>(sql: string, params?: unknown[]) => T[];
  }
>() {}

const PersistenceLayer = Layer.sync(Persistence, () => {
  const db = new Database(":memory:");
  db.exec(
    `CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, payload TEXT NOT NULL)`,
  );
  return {
    run: (sql: string, params: unknown[] = []) =>
      db.prepare(sql).run(...params),
    all: <T>(sql: string, params: unknown[] = []) =>
      db.prepare(sql).all(...params) as T[],
  };
});

// --- EventStore Service ---

class EventStore extends Context.Tag("EventStore")<
  EventStore,
  {
    add: (payload: string) => Effect.Effect<void>;
    getAll: () => Effect.Effect<Event[]>;
  }
>() {}

const EventStoreLayer = Layer.effect(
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

// --- Program ---

const program = Effect.gen(function* () {
  const eventStore = yield* EventStore;

  yield* eventStore.add("user.signed_up");
  yield* eventStore.add("order.placed");
  yield* eventStore.add("payment.completed");

  const events = yield* eventStore.getAll();
  yield* Console.log(`Event count: ${events.length}`);
});

// --- Wiring ---

const main = pipe(
  program,
  Effect.provide(EventStoreLayer),
  Effect.provide(PersistenceLayer),
);

Effect.runSync(main);
