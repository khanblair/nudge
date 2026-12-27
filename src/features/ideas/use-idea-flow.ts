import * as Clipboard from 'expo-clipboard';
import { Check, CircleAlert } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { dataChanged } from '@/data/changes';
import { clearPending, getPending, setPending, toggleSaved } from '@/data/ideas-repo';
import { getSetting, setSetting } from '@/data/settings-repo';
import { ideaText, type Idea } from '@/domain/ideas';
import { platformName, type PlatformId } from '@/domain/setup';
import type { ToastState } from '@/features/logging/use-logging';
import { openPlatform } from '@/services/platforms';

/** Asks "Posted?" after the app comes back, or on launch if Android closed it. */
function usePosted() {
  const [pending, setAsked] = useState(() => getPending(new Date()));
  useEffect(() => {
    let left = false;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') left = true;
      if (state === 'active' && left) {
        left = false;
        setAsked(getPending(new Date()));
      }
    });
    return () => sub.remove();
  }, []);
  const hide = () => setAsked(null);
  const dismiss = () => {
    clearPending();
    hide();
  };
  return { pending, hide, dismiss };
}

type Actions = {
  log: (platformId: PlatformId, ideaId: number, postedAt: Date) => boolean;
  setToast: (toast: ToastState) => void;
};

export function useIdeaFlow({ log, setToast }: Actions) {
  const { pending, hide, dismiss } = usePosted();

  const use = async (idea: Idea) => {
    await Clipboard.setStringAsync(ideaText(idea));
    setPending(idea);
    setToast({ message: 'Copied', icon: Check });
    try {
      await openPlatform(idea.platform);
    } catch {
      setToast({ message: `Copied. Open ${platformName(idea.platform)} to post.`, icon: CircleAlert });
    }
  };

  const confirm = () => {
    if (!pending) return;
    // The post went out around the time the app was left, which may be a day before this answer.
    // Saving the post answers the question; if the save fails it is asked again.
    log(pending.platformId, pending.ideaId, new Date(pending.openedAt));
    hide();
  };

  const another = () => {
    setSetting('idea_offset', String(Number(getSetting('idea_offset') ?? 0) + 1));
    dataChanged();
  };

  return { pending, use, confirm, dismiss, another, save: toggleSaved };
}
