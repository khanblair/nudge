import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { saveSetup } from '@/data/setup-repo';
import type { SetupDraft } from '@/domain/setup';
import { hasNotificationPermission, requestNotificationPermission } from '@/services/notifications';

const goHome = () => router.replace('/');

/** Saves first, then asks for notifications, so a closed prompt loses nothing. */
export function useFinishSetup() {
  const [state, setState] = useState<'idle' | 'busy' | 'denied' | 'failed'>('idle');

  useEffect(() => {
    if (state !== 'denied') return;
    // The owner may turn notifications on in settings and come back.
    const sub = AppState.addEventListener('change', async (next) => {
      if (next === 'active' && (await hasNotificationPermission())) goHome();
    });
    return () => sub.remove();
  }, [state]);

  const finish = async (draft: SetupDraft) => {
    setState('busy');
    try {
      saveSetup(draft);
    } catch {
      setState('failed');
      return;
    }
    const granted = await requestNotificationPermission().catch(() => false);
    if (granted) goHome();
    else setState('denied');
  };

  return { state, finish, skip: goHome };
}
