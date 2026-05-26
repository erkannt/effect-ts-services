import { Effect, Console } from "effect";
import { makePersistence } from "./persistence.js";
import { makeEventStore } from "./eventStore.js";
import type { EventStore } from "./eventStore.js";

const behaviour = (eventStore: EventStore) =>
  Effect.gen(function* () {
    yield* eventStore.add("user.signed_up");
    yield* eventStore.add("order.placed");
    yield* eventStore.add("payment.completed");

    const events = yield* eventStore.getAll();

    yield* Console.log(`Event count: ${events.length}`);
  });

const persistence = makePersistence();
const eventStore = makeEventStore(persistence);
const main = behaviour(eventStore);

Effect.runSync(main);
