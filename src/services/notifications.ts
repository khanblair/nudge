import * as Notifications from 'expo-notifications';
import { AndroidImportance, SchedulableTriggerInputTypes } from 'expo-notifications';

import type { Category, Planned } from '@/domain/plan';

const CHANNEL = 'reminders';

// Without this a reminder that arrives while Nudge is open is not shown.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const ensureChannel = () =>
  Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Reminders', importance: AndroidImportance.DEFAULT });

export async function hasNotificationPermission(): Promise<boolean> {
  return (await Notifications.getPermissionsAsync()).granted;
}

/** Android 13+ shows the prompt only after a channel exists. */
export async function requestNotificationPermission(): Promise<boolean> {
  await ensureChannel();
  if (await hasNotificationPermission()) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

// Every button opens the app, so nothing has to run while it is closed.
const BUTTONS = {
  posted: { identifier: 'posted', buttonTitle: 'Posted', options: { opensAppToForeground: true } },
  snooze: { identifier: 'snooze', buttonTitle: 'Snooze 1 h', options: { opensAppToForeground: true } },
  more: { identifier: 'more', buttonTitle: 'More', options: { opensAppToForeground: true } },
};

// Category names may not contain ":" or "-".
const CATEGORIES: Record<Category, Notifications.NotificationAction[]> = {
  post: [BUTTONS.posted, BUTTONS.snooze, BUTTONS.more],
  snoozeOnly: [BUTTONS.snooze, BUTTONS.more],
};

/**
 * Makes the phone's scheduled list match the plan. New ones go in before old ones
 * are cancelled, so stopping half way never leaves the phone with nothing.
 */
export async function schedulePlan(plan: Planned[]) {
  await ensureChannel();
  for (const [name, buttons] of Object.entries(CATEGORIES)) {
    await Notifications.setNotificationCategoryAsync(name, buttons);
  }
  for (const item of plan) {
    await Notifications.scheduleNotificationAsync({
      identifier: item.id,
      content: {
        title: 'Nudge',
        body: item.body,
        categoryIdentifier: item.category ?? undefined,
        data: { kind: item.kind, platformId: item.platformId },
      },
      trigger: { type: SchedulableTriggerInputTypes.DATE, date: item.at, channelId: CHANNEL },
    });
  }
  const planned = new Set(plan.map((item) => item.id));
  for (const { identifier } of await Notifications.getAllScheduledNotificationsAsync()) {
    if (!planned.has(identifier)) await Notifications.cancelScheduledNotificationAsync(identifier);
  }
}
