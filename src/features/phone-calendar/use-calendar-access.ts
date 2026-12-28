import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { calendarAllowed } from '@/services/calendar';

/** Null until known. Checked again on return, so a change made in phone settings shows. */
export function useCalendarAccess() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => {
    const check = () => {
      calendarAllowed()
        .then(setAllowed)
        .catch((error) => {
          console.warn('Calendar permission unknown', error);
          setAllowed(false);
        });
    };
    check();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => sub.remove();
  }, []);
  return [allowed, setAllowed] as const;
}
