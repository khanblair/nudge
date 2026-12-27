import { CircleAlert, RotateCw } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Notice } from '@/components/ui/notice';
import { Toast } from '@/components/ui/toast';
import { TAB_BAR_HEIGHT } from '@/theme/tokens';

import { chooserPlatforms } from './chooser-platforms';
import { LogSheet } from './log-sheet';
import type { useLogging } from './use-logging';

type Logging = ReturnType<typeof useLogging>;

export function SaveFailedNotice({ logging }: { logging: Logging }) {
  if (!logging.failed) return null;
  return (
    <Notice
      icon={CircleAlert}
      tone="danger"
      text={`Post not saved. ${logging.failed.reason}`}
      action="Retry"
      actionIcon={RotateCw}
      onAction={logging.retry}
    />
  );
}

/** The toast above the tab bar and the post sheet, for any tab that logs or edits. */
export function LogOverlay({ logging }: { logging: Logging }) {
  const insets = useSafeAreaInsets();
  return (
    <>
      {logging.toast && (
        <Toast {...logging.toast} bottom={TAB_BAR_HEIGHT + insets.bottom + 12} onDone={logging.clearToast} />
      )}
      {logging.sheet && (
        <LogSheet
          target={logging.sheet}
          platforms={chooserPlatforms()}
          onClose={() => logging.setSheet(null)}
          onDelete={logging.remove}
        />
      )}
    </>
  );
}
