import * as Notifications from 'expo-notifications';

import type { PlanKind } from '@/domain/plan';
import type { PlatformId } from '@/domain/setup';

export type ReminderTap = {
  /** Names this one tap, so it can be ignored if it is handed over again. */
  key: string;
  action: 'open' | 'posted' | 'snooze' | 'more';
  kind: PlanKind;
  platformId: PlatformId | null;
};

function toTap(response: Notifications.NotificationResponse): ReminderTap {
  const { actionIdentifier, notification } = response;
  const { identifier, content } = notification.request;
  const data = content.data as { kind: PlanKind; platformId: PlatformId | null };
  const open = actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER;
  return {
    key: `${identifier}|${actionIdentifier}|${notification.date}`,
    action: open ? 'open' : (actionIdentifier as ReminderTap['action']),
    kind: data.kind,
    platformId: data.platformId,
  };
}

/** Calls `handle` for the tap that opened the app and for each later one. */
export function onReminderTap(handle: (tap: ReminderTap) => void): () => void {
  const take = (response: Notifications.NotificationResponse) => {
    Notifications.clearLastNotificationResponse();
    // A button press does not remove the notification by itself.
    Notifications.dismissNotificationAsync(response.notification.request.identifier).catch(() => undefined);
    handle(toTap(response));
  };
  const sub = Notifications.addNotificationResponseReceivedListener(take);
  const last = Notifications.getLastNotificationResponse();
  if (last) take(last);
  return () => sub.remove();
}
