import { addDays, endOfMonth, endOfWeek, parseISO, startOfMonth, startOfWeek } from 'date-fns';

import { dayState } from './day';
import { toLocalDate, type LocalDate } from './week';

export type CalendarLook = 'posted' | 'missed' | 'upcoming' | 'plain';

/** Whole weeks, Monday first, that cover the month of `month`. */
export function monthGrid(month: Date): LocalDate[] {
  const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
  const days: LocalDate[] = [];
  for (let day = startOfWeek(startOfMonth(month), { weekStartsOn: 1 }); day <= end; day = addDays(day, 1)) {
    days.push(toLocalDate(day));
  }
  return days;
}

/** Days of another month and days before the install carry no mark. */
export function calendarLook(
  date: LocalDate,
  month: Date,
  today: LocalDate,
  installedOn: LocalDate,
  posted: boolean,
): CalendarLook {
  if (parseISO(date).getMonth() !== month.getMonth()) return 'plain';
  const state = dayState(date, today, installedOn, posted);
  if (state !== 'open') return state;
  return date < installedOn ? 'plain' : 'upcoming';
}
