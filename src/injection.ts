import { Effect, Console } from "effect";
import Database from "better-sqlite3";

// --- Persistence ---

type Persistence = {
  run: (sql: string, params?: unknown[]) => void;
  all: <T>(sql: string, params?: unknown[]) => T[];
};

const makePersistence = (): Persistence => {
  const db = new Database(":memory:");
  db.exec(
    `CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, payload TEXT NOT NULL)`,
  );
  return {
    run: (sql, params = []) => db.prepare(sql).run(...params),
    all: <T>(sql: string, params: unknown[] = []) =>
      db.prepare(sql).all(...params) as T[],
  };
};

// --- EventStore ---

type Event = { id: number; payload: string };

type EventStore = {
  add: (payload: string) => Effect.Effect<void>;
  getAll: () => Effect.Effect<Event[]>;
};

const makeEventStore = (persistence: Persistence): EventStore => ({
  add: (payload) =>
    Effect.sync(() => {
      persistence.run(`INSERT INTO events (payload) VALUES (?)`, [payload]);
    }),

  getAll: () =>
    Effect.sync(() =>
      persistence.all<Event>(`SELECT id, payload FROM events ORDER BY id`),
    ),
});

// --- Program ---

const makeProgram = (eventStore: EventStore) =>
  Effect.gen(function* () {
    yield* eventStore.add("user.signed_up");
    yield* eventStore.add("order.placed");
    yield* eventStore.add("payment.completed");

    const events = yield* eventStore.getAll();
    yield* Console.log(`Event count: ${events.length}`);
  });

// --- Wiring ---

const persistence = makePersistence();
const eventStore = makeEventStore(persistence);
const program = makeProgram(eventStore);

Effect.runSync(program);
