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
  status: "added" | "removed" | "matched";
  before?: Event;
  after?: Event;
  changedFields: ComparedField[];
  orderChanged: boolean;
};

function key(event: Event) {
  return `${event.type}/${event.id}`;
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

/** Compare validated recordings for the same contract without inferring identity. */
export function compareFixtures(beforeInput: unknown, afterInput: unknown) {
  const before = validateFixture(beforeInput);
  const after = validateFixture(afterInput);
  if (before.exhibitId !== after.exhibitId)
    throw new Error("Choose two fixtures for the same exhibit ID.");

  const originals = new Map(before.events.map((event) => [key(event), event]));
  const revised = new Map(after.events.map((event) => [key(event), event]));
  const shared = new Set([...originals.keys()].filter((id) => revised.has(id)));
  const beforePositions = sharedPositions(before.events, shared);
  const afterPositions = sharedPositions(after.events, shared);
  const events: EventDifference[] = after.events.map((event) => {
    const id = key(event);
    const original = originals.get(id);
    return original
      ? {
          status: "matched",
          before: original,
          after: event,
          changedFields: comparedFields.filter(
            (field) => !equal(original[field], event[field]),
          ),
          orderChanged: beforePositions.get(id) !== afterPositions.get(id),
        }
      : {
          status: "added",
          after: event,
          changedFields: [],
          orderChanged: false,
        };
  });
  for (const event of before.events) {
    if (!revised.has(key(event)))
      events.push({
        status: "removed",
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
