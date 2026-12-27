import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const msToMidnight = (from: Date) =>
  new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1).getTime() - from.getTime() + 500;

/** The current time, refreshed when the app comes back and when the day changes. */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(new Date());
    });
    const timer = setTimeout(() => setNow(new Date()), msToMidnight(now));
    return () => {
      sub.remove();
      clearTimeout(timer);
    };
  }, [now]);
  return now;
}
