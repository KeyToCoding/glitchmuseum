import { useSyncExternalStore } from "react";
import type { Report } from "glitchmuseum-core";

type Run = Pick<Report, "fixture" | "status" | "counts">;
let recent: Run[] = [];
const listeners = new Set<() => void>();

function replace(runs: Run[]) {
  recent = runs;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function recordRun({ fixture, status, counts }: Report) {
  replace([...recent, { fixture, status, counts }].slice(-50));
}

export function clearRuns() {
  replace([]);
}

export function useRuns() {
  return useSyncExternalStore(subscribe, () => recent);
}
