import { addDays, addHours, set } from 'date-fns';

import { parseTime } from './setup';

export type SnoozeKey = 'hour' | 'evening' | 'morning';

export type SnoozeChoice = { key: SnoozeKey; label: string; at: Date };

/** `time` is `HH:mm` on the calendar day of `day`. */
export function atTime(day: Date, time: string): Date {
  const { hour, minute } = parseTime(time);
  return set(day, { hours: hour, minutes: minute, seconds: 0, milliseconds: 0 });
}

export const inOneHour = (now: Date): Date => addHours(now, 1);

/**
 * "This evening" is the follow-up time and "tomorrow morning" the reminder time.
 * An evening that has passed is not offered.
 */
export function snoozeChoices(now: Date, times: { daily: string; followUp: string }): SnoozeChoice[] {
  const choices: SnoozeChoice[] = [{ key: 'hour', label: 'In 1 hour', at: inOneHour(now) }];
  const evening = atTime(now, times.followUp);
  if (evening > now) choices.push({ key: 'evening', label: 'This evening', at: evening });
  choices.push({ key: 'morning', label: 'Tomorrow morning', at: atTime(addDays(now, 1), times.daily) });
  return choices;
}
