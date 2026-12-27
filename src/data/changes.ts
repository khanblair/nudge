import { useSyncExternalStore } from 'react';

// Screens rerun their queries when this number moves.
let version = 0;
const listeners = new Set<() => void>();

export function dataChanged() {
  version += 1;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useDataVersion = () => useSyncExternalStore(subscribe, () => version);
