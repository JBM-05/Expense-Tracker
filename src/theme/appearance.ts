import { useSyncExternalStore } from "react";

/**
 * Optional light/dark override. `null` follows the system setting, which is the
 * default and the only behaviour users see; the dev screen uses the override to
 * check the Figma dark-mode frames without changing the phone's settings.
 */
export type AppearanceOverride = "light" | "dark" | null;

let override: AppearanceOverride = null;
const listeners = new Set<() => void>();

export function setAppearanceOverride(next: AppearanceOverride): void {
  override = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAppearanceOverride(): AppearanceOverride {
  return useSyncExternalStore(subscribe, () => override, () => override);
}
