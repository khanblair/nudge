import {
  addDays,
  differenceInCalendarDays,
  endOfMonth,
  format,
  parseISO,
  startOfWeek,
  subDays,
  type Day,
} from 'date-fns';

/** A local calendar date as `yyyy-MM-dd`. Never derived from UTC. */
export type LocalDate = string;

export const toLocalDate = (date: Date): LocalDate => format(date, 'yyyy-MM-dd');

/**
 * A change of the first day of the week. Weeks start on `startsOn` from `from`. The week
 * that was running when it was chosen began on `joins` and is cut or stretched to `from`.
 */
export type WeekChange = { startsOn: Day; from: LocalDate; joins: LocalDate };

/** Oldest first. With no changes, weeks start on Monday. */
export type WeekRules = WeekChange[];

const MONDAY: Day = 1;

/** The first day chosen last, whether or not it has begun. */
export const chosenStart = (rules: WeekRules): Day => rules[rules.length - 1]?.startsOn ?? MONDAY;

/** The first day of the week that holds `date`. */
export function weekStartOf(date: Date, rules: WeekRules): LocalDate {
  const day = toLocalDate(date);
  const next = rules.find((change) => change.from > day);
  if (next && day >= next.joins) return next.joins;
  const current = [...rules].reverse().find((change) => change.from <= day);
  return toLocalDate(startOfWeek(date, { weekStartsOn: current?.startsOn ?? MONDAY }));
}

/** Every day of the week: seven, or fewer or more in the week where the first day changed. */
export function weekDates(weekStart: LocalDate, rules: WeekRules): LocalDate[] {
  const dates = [weekStart];
  for (let day = addDays(parseISO(weekStart), 1); weekStartOf(day, rules) === weekStart; day = addDays(day, 1)) {
    dates.push(toLocalDate(day));
  }
  return dates;
}

export const previousWeek = (weekStart: LocalDate, rules: WeekRules): LocalDate =>
  weekStartOf(subDays(parseISO(weekStart), 1), rules);

/** Day of the week, 1 for its first day. */
export const dayNumber = (date: Date, rules: WeekRules): number =>
  differenceInCalendarDays(date, parseISO(weekStartOf(date, rules))) + 1;

export const weekLength = (date: Date, rules: WeekRules): number =>
  weekDates(weekStartOf(date, rules), rules).length;

/** Both counts include today. */
export const daysLeftInWeek = (date: Date, rules: WeekRules): number =>
  weekLength(date, rules) - dayNumber(date, rules) + 1;

export const daysLeftInMonth = (date: Date): number => differenceInCalendarDays(endOfMonth(date), date) + 1;

/** The new first day begins at its next occurrence after today. A choice not yet begun is replaced. */
export function changeWeekStart(rules: WeekRules, startsOn: Day, today: Date): WeekRules {
  const now = toLocalDate(today);
  const begun = rules.filter((change) => change.from <= now);
  if (startsOn === chosenStart(begun)) return begun;
  let from = addDays(today, 1);
  while (from.getDay() !== startsOn) from = addDays(from, 1);
  return [...begun, { startsOn, from: toLocalDate(from), joins: weekStartOf(today, begun) }];
}

/** 3 January 2027 was a Sunday, day 0. */
export const dayName = (day: Day): string => format(addDays(new Date(2027, 0, 3), day), 'EEEE');

/** The day the summary is sent: the last of a week that starts on `startsOn`. */
export const lastDay = (startsOn: Day): Day => ((startsOn + 6) % 7) as Day;
