import { useEffect, useState } from 'react';
import { Alert, AppState } from 'react-native';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { clearPending, getPending } from '@/data/ideas-repo';
import { platformName } from '@/domain/setup';
import { LogOverlay } from '@/features/logging/log-overlay';
import { useLogging } from '@/features/logging/use-logging';

/**
 * Asks "Posted?" after the app comes back, or on launch if Android closed it. The tabs
 * layout holds the only copy, so one answer can never log two posts.
 */
export function PostedPrompt() {
  const logging = useLogging();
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

  const dismiss = () => {
    clearPending();
    setAsked(null);
  };
  const confirm = () => {
    if (!pending) return;
    // The post went out around the time the app was left, which may be a day before this answer.
    // Saving the post answers the question; if the save fails it is asked again next time.
    const saved = logging.log(pending.platformId, pending.ideaId, new Date(pending.openedAt));
    if (!saved) Alert.alert('Post not saved', 'Free some space. Nudge will ask again.');
    setAsked(null);
  };

  return (
    <>
      <LogOverlay logging={logging} />
      {pending && (
        <ConfirmDialog
          title="Posted?"
          body={`${platformName(pending.platformId)}: ${pending.hook}`}
          cancel="Not now"
          confirm="Log post"
          onCancel={dismiss}
          onConfirm={confirm}
        />
      )}
    </>
  );
}
