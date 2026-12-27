import { useEffect } from 'react';
import { AppState } from 'react-native';

import { isSetupDone } from '@/data/setup-repo';
import { refillIfNeeded } from '@/features/ideas/ai-actions';
import { checkDaily } from '@/features/settings/update-check';

function run() {
  if (!isSetupDone()) return;
  refillIfNeeded().catch((error) => console.warn('Ideas not refilled', error));
  checkDaily().catch((error) => console.warn('Update check failed', error));
}

/** Work done when the app opens or comes back: top up AI ideas and look for a new version. */
export function useAppOpen() {
  useEffect(() => {
    run();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') run();
    });
    return () => sub.remove();
  }, []);
}
