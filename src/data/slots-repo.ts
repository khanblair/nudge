import type { Slot } from '@/domain/slots';

import { dataChanged } from './changes';
import { getDb } from './db';
import { getSetting, setSetting } from './settings-repo';

export const getCalendarOn = (): boolean => getSetting('calendar_on') === '1';

export function setCalendarOn(on: boolean) {
  setSetting('calendar_on', on ? '1' : '0');
  dataChanged();
}

/** Monday first, then by time. */
export function listSlots(): Slot[] {
  return getDb().getAllSync<Slot>(
    `SELECT id, platform_id AS platformId, weekday, time, event_id AS eventId
     FROM slots ORDER BY (weekday + 6) % 7, time`,
  );
}

export function addSlot(slot: Omit<Slot, 'id'>) {
  getDb().runSync(
    'INSERT INTO slots (platform_id, weekday, time, event_id) VALUES (?, ?, ?, ?)',
    slot.platformId,
    slot.weekday,
    slot.time,
    slot.eventId,
  );
  dataChanged();
}

export function removeSlot(id: number) {
  getDb().runSync('DELETE FROM slots WHERE id = ?', id);
  dataChanged();
}
