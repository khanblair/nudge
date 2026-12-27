import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useDataVersion } from '@/data/changes';

import { reschedule } from './reschedule';

/** Plans the reminders again when the app opens, comes back, or the data changes. */
export function useReminders() {
  const version = useDataVersion();
  useEffect(() => {
    reschedule();
  }, [version]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') reschedule();
    });
    return () => sub.remove();
  }, []);
}
