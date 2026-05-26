import { Effect, Console, pipe } from "effect";
import { EventStore, EventStoreLayer } from "./eventStore.js";
import { PersistenceLayer } from "./persistence.js";

const behaviour = Effect.gen(function* () {
  const eventStore = yield* EventStore;

  yield* eventStore.add("user.signed_up");
  yield* eventStore.add("order.placed");
  yield* eventStore.add("payment.completed");

  const events = yield* eventStore.getAll();

  yield* Console.log(`Event count: ${events.length}`);
});

const main = pipe(
  behaviour,
  Effect.provide(EventStoreLayer),
  Effect.provide(PersistenceLayer),
);

Effect.runSync(main);
