import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

export async function hasNotificationPermission(): Promise<boolean> {
  return (await Notifications.getPermissionsAsync()).granted;
}

/** Android 13+ shows the prompt only after a channel exists. */
export async function requestNotificationPermission(): Promise<boolean> {
  await Notifications.setNotificationChannelAsync('reminders', {
    name: 'Reminders',
    importance: AndroidImportance.DEFAULT,
  });
  if (await hasNotificationPermission()) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}
