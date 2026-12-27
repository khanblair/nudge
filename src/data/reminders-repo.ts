import type { Snooze } from '@/domain/plan';
import { defaultDraft, type PlatformId, type ReminderKey } from '@/domain/setup';

import { dataChanged } from './changes';
import { getDb } from './db';
import { getSetting, setSetting } from './settings-repo';

const KEYS: Record<ReminderKey, { time: string; on: string }> = {
  daily: { time: 'reminder_time', on: 'reminder_on' },
  followUp: { time: 'followup_time', on: 'followup_on' },
  summary: { time: 'summary_time', on: 'summary_on' },
};

export function getReminderTimes(): Record<ReminderKey, string> {
  const fallback = defaultDraft().times;
  const time = (key: ReminderKey) => getSetting(KEYS[key].time) ?? fallback[key];
  return { daily: time('daily'), followUp: time('followUp'), summary: time('summary') };
}

/** A reminder is on until it is switched off. */
export function getReminderSwitches(): Record<ReminderKey, boolean> {
  const on = (key: ReminderKey) => getSetting(KEYS[key].on) !== '0';
  return { daily: on('daily'), followUp: on('followUp'), summary: on('summary') };
}

export function setReminderTime(key: ReminderKey, value: string) {
  setSetting(KEYS[key].time, value);
  dataChanged();
}

export function setReminderOn(key: ReminderKey, on: boolean) {
  setSetting(KEYS[key].on, on ? '1' : '0');
  dataChanged();
}

export function getSnooze(): Snooze | null {
  const until = getSetting('snooze_until');
  const platformId = getSetting('snooze_platform') as PlatformId | null;
  return until && platformId ? { until: new Date(until), platformId } : null;
}

export function saveSnooze({ until, platformId }: Snooze) {
  getDb().withTransactionSync(() => {
    setSetting('snooze_until', until.toISOString());
    setSetting('snooze_platform', platformId);
  });
  dataChanged();
}

/**
 * True the first time a notification tap is seen. The same tap can be handed over again
 * after a reload, and "Posted" must not log it twice.
 */
export function claimResponse(key: string): boolean {
  if (getSetting('handled_response') === key) return false;
  setSetting('handled_response', key);
  return true;
}
