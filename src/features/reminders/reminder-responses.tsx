import { format, isSameDay } from 'date-fns';
import { router } from 'expo-router';
import { Clock } from 'lucide-react-native';
import { useEffect, useEffectEvent, useState } from 'react';

import { ActionSheet } from '@/components/ui/action-sheet';
import { claimResponse, getReminderTimes, saveSnooze } from '@/data/reminders-repo';
import { platformName, type PlatformId } from '@/domain/setup';
import { inOneHour, snoozeChoices } from '@/domain/snooze';
import { chooserPlatforms } from '@/features/logging/chooser-platforms';
import { PlatformChooser } from '@/features/logging/platform-chooser';
import type { useLogging } from '@/features/logging/use-logging';
import { onReminderTap, type ReminderTap } from '@/services/notification-responses';
import { onShortcut, registerShortcuts, type Shortcut } from '@/services/shortcuts';

type Logging = ReturnType<typeof useLogging>;

function useSnooze(logging: Logging) {
  return (platformId: PlatformId, until: Date) => {
    const time = format(until, 'HH:mm');
    try {
      saveSnooze({ platformId, until });
    } catch (error) {
      console.warn('Snooze not saved', error);
      return;
    }
    const when = isSameDay(until, new Date()) ? time : `tomorrow, ${time}`;
    logging.setToast({ message: `Snoozed until ${when}`, icon: Clock });
  };
}

/** What a notification button or an icon shortcut does. Home holds it, so its toast is seen. */
export function ReminderResponses({ logging }: { logging: Logging }) {
  const [more, setMore] = useState<PlatformId | null>(null);
  const [choosing, setChoosing] = useState(false);
  const snooze = useSnooze(logging);

  const onTap = useEffectEvent((tap: ReminderTap) => {
    try {
      if (!claimResponse(tap.key)) return;
    } catch (error) {
      // A phone too full to note the tap also cannot save a post, and says so.
      console.warn('Tap not noted', error);
    }
    if (tap.action === 'open' && tap.kind === 'summary') return router.navigate('/stats');
    // Act first: the tap is already noted, so a failing navigation must not lose it.
    if (tap.platformId) {
      if (tap.action === 'posted') logging.log(tap.platformId);
      if (tap.action === 'snooze') snooze(tap.platformId, inOneHour(new Date()));
      if (tap.action === 'more') setMore(tap.platformId);
    }
    router.navigate('/');
  });

  // "Get an idea" opens Home, where the idea card is, until the Ideas screen exists.
  const onPick = useEffectEvent((shortcut: Shortcut) => {
    if (shortcut === 'log') setChoosing(true);
    router.navigate('/');
  });

  useEffect(() => onReminderTap((tap) => onTap(tap)), []);
  useEffect(() => {
    registerShortcuts();
    return onShortcut((shortcut) => onPick(shortcut));
  }, []);

  const choices = more ? snoozeChoices(new Date(), getReminderTimes()) : [];
  return (
    <>
      {more && (
        <ActionSheet
          title={`Snooze ${platformName(more)}`}
          actions={choices.map((c) => ({ key: c.key, label: `${c.label}, ${format(c.at, 'HH:mm')}` }))}
          onCancel={() => setMore(null)}
          onPick={(key) => {
            const choice = choices.find((c) => c.key === key);
            setMore(null);
            if (choice) snooze(more, choice.at);
          }}
        />
      )}
      {choosing && (
        <PlatformChooser
          title="Log a post"
          platforms={chooserPlatforms()}
          onCancel={() => setChoosing(false)}
          onPick={(id) => {
            setChoosing(false);
            logging.log(id);
          }}
        />
      )}
    </>
  );
}
