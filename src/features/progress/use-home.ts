import { useEffect, useMemo, useState } from 'react';

import { useDataVersion } from '@/data/changes';
import { hasNotificationPermission } from '@/services/notifications';

import { loadHome } from './load-home';
import { useNow } from './use-now';

export function useHome() {
  const now = useNow();
  const version = useDataVersion();
  const [notificationsOff, setNotificationsOff] = useState(false);
  useEffect(() => {
    hasNotificationPermission().then((granted) => setNotificationsOff(!granted));
  }, [now]);
  // `version` is not read by loadHome; it says the database changed.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const data = useMemo(() => loadHome(now), [now, version]);
  return { data, notificationsOff };
}
