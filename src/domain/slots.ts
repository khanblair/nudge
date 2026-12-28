import { addDays, set, type Day } from 'date-fns';

import { parseTime, PLATFORMS, platformName, type PlatformId } from './setup';
import { dayName, toLocalDate, type LocalDate } from './week';

export const SLOT_MINUTES = 30;
/** How far ahead events are offered for ideas. */
export const EVENT_DAYS = 14;
export const MAX_PICKED = 5;
const MAX_LISTED = 40;

export type Slot = { id: number; platformId: PlatformId; weekday: Day; time: string; eventId: string };

export const slotTitle = (id: PlatformId): string => `Post on ${platformName(id)}`;

export const slotWhen = (weekday: Day, time: string): string => `${dayName(weekday)}s at ${time}`;

/** The first time this weekday and time come round after `now`. */
export function nextSlotStart(weekday: Day, time: string, now: Date): Date {
  const { hour, minute } = parseTime(time);
  const at = (date: Date) => set(date, { hours: hour, minutes: minute, seconds: 0, milliseconds: 0 });
  const start = at(addDays(now, (weekday - now.getDay() + 7) % 7));
  return start > now ? start : at(addDays(start, 7));
}

export type PhoneEvent = { id: string; title: string; start: Date; allDay: boolean };
export type PickableEvent = { id: string; title: string; date: LocalDate };

/** An all-day event is stored at midnight UTC, so its date is read there. */
const dateOf = (event: PhoneEvent): LocalDate =>
  event.allDay ? event.start.toISOString().slice(0, 10) : toLocalDate(event.start);

/**
 * Events worth offering, soonest first: titled, once each however often they repeat,
 * and never Nudge's own slots, including ones left by an earlier install.
 */
export function pickableEvents(events: PhoneEvent[], slotEventIds: string[]): PickableEvent[] {
  const skip = new Set(slotEventIds);
  const slotNames = new Set(PLATFORMS.map((p) => slotTitle(p.id)));
  const seen = new Set<string>();
  return [...events]
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .flatMap((event) => {
      const title = event.title.trim();
      if (!title || skip.has(event.id) || slotNames.has(title) || seen.has(event.id)) return [];
      seen.add(event.id);
      return [{ id: event.id, title, date: dateOf(event) }];
    })
    .slice(0, MAX_LISTED);
}

type Writable = { allowsModifications: boolean; isPrimary?: boolean; isVisible?: boolean; accessLevel?: string };

/** The phone's main calendar if it can be written to, else one you own, else any writable one. */
export function writableCalendar<T extends Writable>(calendars: T[]): T | null {
  const open = calendars.filter((c) => c.allowsModifications && c.isVisible !== false);
  return open.find((c) => c.isPrimary) ?? open.find((c) => c.accessLevel === 'owner') ?? open[0] ?? null;
}
