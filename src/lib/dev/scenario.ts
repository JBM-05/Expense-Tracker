/**
 * Development-only switches that put the app into the states drawn in Figma
 * (80% used, over budget, empty, network error, offline, receipt outcomes)
 * without editing data. The mock API and the receipt picker read them; the
 * dev screen changes them. Nothing here runs against the real API.
 */

/** Which month of data the mock API serves. */
export type DataScenario = "normal" | "warning" | "over" | "empty";
/** "error" fails every request; "offline" also tells the app it lost its connection. */
export type NetworkScenario = "online" | "error" | "offline";
/** What happens when the user taps "Add receipt photo" (camera arrives in Sprint 4). */
export type ReceiptScenario = "attached" | "denied";

export type Scenario = {
  data: DataScenario;
  network: NetworkScenario;
  receipt: ReceiptScenario;
};

export const DEFAULT_SCENARIO: Scenario = { data: "normal", network: "online", receipt: "attached" };

let current: Scenario = DEFAULT_SCENARIO;
const listeners = new Set<(next: Scenario, previous: Scenario) => void>();

export function getScenario(): Scenario {
  return current;
}

export function setScenario(change: Partial<Scenario>): void {
  const previous = current;
  current = { ...current, ...change };
  listeners.forEach((listener) => listener(current, previous));
}

/** Subscribes to changes; returns the unsubscribe function (fits useSyncExternalStore). */
export function subscribeScenario(listener: (next: Scenario, previous: Scenario) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
