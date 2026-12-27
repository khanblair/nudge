import type { LocalDate } from './week';

export type DayState = 'posted' | 'missed' | 'open';

/** Days before the app was installed are never missed. */
export function dayState(date: LocalDate, today: LocalDate, installedOn: LocalDate, posted: boolean): DayState {
  if (posted) return 'posted';
  return date < today && date >= installedOn ? 'missed' : 'open';
}
