import { canonicalize } from "./fingerprint.js";
import type { Fixture } from "./schema.js";
import { validateFixture } from "./validate.js";

type Event = Fixture["events"][number];
const comparedFields = [
  "actor",
  "description",
  "critical",
  "input",
  "output",
  "state",
  "files",
  "timestamp",
] as const;
type ComparedField = (typeof comparedFields)[number];

export type EventDifference = {
  status:
    "added" | "removed" | "matched" | "unpaired-before" | "unpaired-after";
  before?: Event;
  after?: Event;
  changedFields: ComparedField[];
  orderChanged: boolean;
  elapsedDeltaMs?: number;
};

function key(event: Event) {
  return `${event.type}/${event.id}`;
}

function positionalId(event: Event) {
  return (
    (/^event-[0-9]+$/.test(event.id) &&
      ["runner", "runtime"].includes(event.actor)) ||
    (/^span-[0-9]+$/.test(event.id) && event.actor === "telemetry")
  );
}

function equal(left: unknown, right: unknown) {
  if (left === undefined || right === undefined) return left === right;
  return canonicalize(left) === canonicalize(right);
}

function sharedPositions(events: Event[], shared: Set<string>) {
  return new Map(
    events
      .filter((event) => shared.has(key(event)))
      .map((event, index) => [key(event), index]),
  );
}

function elapsedMilliseconds(events: readonly Event[]) {
  const started = events[0]?.timestamp;
  if (!started) return new Map<string, number>();
  const firstMs = Date.parse(started);
  return new Map(
    events.flatMap((event) => {
      if (!event.timestamp) return [];
      const elapsed = Date.parse(event.timestamp) - firstMs;
      return Number.isFinite(elapsed) && elapsed >= 0
        ? [[key(event), elapsed]]
        : [];
    }),
  );
}

/** Compare validated recordings for the same contract without inferring identity. */
export function compareFixtures(beforeInput: unknown, afterInput: unknown) {
  const before = validateFixture(beforeInput);
  const after = validateFixture(afterInput);
  if (before.exhibitId !== after.exhibitId)
    throw new Error("Choose two fixtures for the same exhibit ID.");

  const originals = new Map(
    before.events
      .filter((event) => !positionalId(event))
      .map((event) => [key(event), event]),
  );
  const revised = new Map(
    after.events
      .filter((event) => !positionalId(event))
      .map((event) => [key(event), event]),
  );
  const shared = new Set([...originals.keys()].filter((id) => revised.has(id)));
  const beforePositions = sharedPositions(before.events, shared);
  const afterPositions = sharedPositions(after.events, shared);
  const beforeElapsed = elapsedMilliseconds(before.events);
  const afterElapsed = elapsedMilliseconds(after.events);
  const events: EventDifference[] = after.events.map((event) => {
    const id = key(event);
    const original = positionalId(event) ? undefined : originals.get(id);
    const originalTime = beforeElapsed.get(id);
    const revisedTime = afterElapsed.get(id);
    return original
      ? {
          status: "matched",
          before: original,
          after: event,
          changedFields: comparedFields.filter(
            (field) => !equal(original[field], event[field]),
          ),
          orderChanged: beforePositions.get(id) !== afterPositions.get(id),
          ...(originalTime !== undefined &&
            revisedTime !== undefined && {
              elapsedDeltaMs: revisedTime - originalTime,
            }),
        }
      : {
          status: positionalId(event) ? "unpaired-after" : "added",
          after: event,
          changedFields: [],
          orderChanged: false,
        };
  });
  for (const event of before.events) {
    if (positionalId(event) || !revised.has(key(event)))
      events.push({
        status: positionalId(event) ? "unpaired-before" : "removed",
        before: event,
        changedFields: [],
        orderChanged: false,
      });
  }
  return {
    exhibitId: before.exhibitId,
    events,
    initialStateChanged: !equal(before.initialState, after.initialState),
    finalStateChanged: !equal(before.finalState, after.finalState),
  };
}
