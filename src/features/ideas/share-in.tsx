import { router, usePathname } from 'expo-router';
import { useShareIntent } from 'expo-share-intent';
import { useEffect, useEffectEvent } from 'react';
import { Alert } from 'react-native';

import { getDraft, saveDraft } from '@/data/drafts-repo';
import { isSetupDone } from '@/data/setup-repo';

import type { FormValue } from './idea-form';

const MAX_SHARED = 5000;

/** Adds shared text to the unfinished new idea, so neither is lost, and opens it. */
export function ShareIn() {
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntent();
  const path = usePathname();

  const receive = useEffectEvent(() => {
    const text = (shareIntent.text ?? shareIntent.webUrl ?? '').trim().slice(0, MAX_SHARED);
    resetShareIntent();
    if (!text) return;
    try {
      const stored = getDraft('idea:new');
      const old = stored ? (JSON.parse(stored) as FormValue) : null;
      const draft: FormValue = { text: old ? `${old.text}\n${text}` : text, platformId: old?.platformId ?? null };
      saveDraft('idea:new', JSON.stringify(draft));
      // Before setup there is nowhere to open it; it waits under "Add an idea".
      if (!isSetupDone()) return;
      const open = { pathname: '/idea', params: { shared: old ? 'more' : 'new', at: String(Date.now()) } } as const;
      // Never two forms on one draft: the older one would write its stale text back.
      if (path === '/idea') router.replace(open);
      else router.push(open);
    } catch (error) {
      console.warn('Shared text not kept', error);
      Alert.alert('Not saved', 'Nudge could not keep the shared text.');
    }
  });

  useEffect(() => {
    if (hasShareIntent) receive();
  }, [hasShareIntent]);

  return null;
}
