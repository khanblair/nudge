import { addDays, differenceInCalendarDays, endOfMonth, format, parseISO, startOfWeek, subWeeks } from 'date-fns';

/** A local calendar date as `yyyy-MM-dd`. Never derived from UTC. */
export type LocalDate = string;

export const toLocalDate = (date: Date): LocalDate => format(date, 'yyyy-MM-dd');

/** Monday of the week that holds `date`. */
export function weekStartOf(date: Date): LocalDate {
  return toLocalDate(startOfWeek(date, { weekStartsOn: 1 }));
}

export function weekDates(weekStart: LocalDate): LocalDate[] {
  const first = parseISO(weekStart);
  return Array.from({ length: 7 }, (_, i) => toLocalDate(addDays(first, i)));
}

export const previousWeek = (weekStart: LocalDate): LocalDate => toLocalDate(subWeeks(parseISO(weekStart), 1));

/** Day of the week, 1 (Monday) to 7 (Sunday). */
export function dayNumber(date: Date): number {
  return differenceInCalendarDays(date, parseISO(weekStartOf(date))) + 1;
}

/** Both counts include today. */
export const daysLeftInWeek = (date: Date): number => 8 - dayNumber(date);

export const daysLeftInMonth = (date: Date): number => differenceInCalendarDays(endOfMonth(date), date) + 1;
