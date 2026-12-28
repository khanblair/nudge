import { useMemo, useSyncExternalStore } from 'react';

// Screens rerun their queries when this number moves.
let version = 0;
const listeners = new Set<() => void>();

export function dataChanged() {
  version += 1;
  listeners.forEach((listener) => listener());
}

/** For work outside React that follows the data. Returns how to stop. */
export function onDataChanged(listener: () => void) {
  return subscribe(listener);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useDataVersion = () => useSyncExternalStore(subscribe, () => version);

/** A read that runs again after any change. `load` must not depend on component state. */
export function useQuery<T>(load: () => T): T {
  const version = useDataVersion();
  // `version` is not read by `load`; it says the database changed.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => load(), [version]);
}
