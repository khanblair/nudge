import { addDays } from 'date-fns';

import { bestPlatform, isWeekDone, orderByNeed, paceStatus, weekTotals, type PlatformWeek } from './pace';
import { platformName, type PlatformId, type ReminderKey } from './setup';
import { atTime } from './snooze';
import { dayNumber, daysLeftInWeek, toLocalDate, weekLength, weekStartOf, type WeekRules } from './week';

export const PLAN_DAYS = 30;

export type PlanKind = 'daily' | 'followup' | 'summary' | 'snooze';

/** The buttons a notification carries. `post` has Posted, Snooze 1 h and More; `snoozeOnly` drops Posted. */
export type Category = 'post' | 'snoozeOnly';

export type Planned = {
  id: string;
  at: Date;
  kind: PlanKind;
  /** The platform the buttons act on, or null when there are no buttons. */
  platformId: PlatformId | null;
  body: string;
  category: Category | null;
};

export type Snooze = { until: Date; platformId: PlatformId };

export type PlanInput = {
  now: Date;
  times: Record<ReminderKey, string>;
  on: Record<ReminderKey, boolean>;
  /** Enabled platforms in the order set up, with this week's counts. */
  platforms: PlatformWeek[];
  snooze: Snooze | null;
  weeks: WeekRules;
};

const counted = (platform: PlatformWeek) =>
  `${platformName(platform.id)}: ${platform.target - platform.logged} left`;

function reminderText(platform: PlatformWeek, date: Date, weeks: WeekRules): string {
  if (platform.logged >= platform.target) {
    return `${platformName(platform.id)}: ${platform.logged} of ${platform.target} this week.`;
  }
  const days = daysLeftInWeek(date, weeks);
  return `${counted(platform)}, ${days} ${days === 1 ? 'day' : 'days'} to go. An idea is ready.`;
}

function daily(at: Date, week: PlatformWeek[], weeks: WeekRules): Planned {
  const id = `daily-${toLocalDate(at)}`;
  if (isWeekDone(week)) {
    const { logged, target } = weekTotals(week);
    const body = `Week done, ${logged} of ${target} posts. Save an idea for next week.`;
    return { id, at, kind: 'daily', platformId: null, body, category: null };
  }
  const top = orderByNeed(week, dayNumber(at, weeks), weekLength(at, weeks))[0];
  return { id, at, kind: 'daily', platformId: top.id, body: reminderText(top, at, weeks), category: 'post' };
}

function followUp(at: Date, week: PlatformWeek[], weeks: WeekRules): Planned | null {
  const day = dayNumber(at, weeks);
  const length = weekLength(at, weeks);
  const behind = orderByNeed(week, day, length).filter(
    (p) => paceStatus(p.logged, p.target, day, length) === 'behind',
  );
  if (behind.length === 0) return null;
  const list = behind.map((p) => `${platformName(p.id)} ${p.target - p.logged}`).join(', ');
  return {
    id: `followup-${toLocalDate(at)}`,
    at,
    kind: 'followup',
    platformId: behind[0].id,
    body: `Still to post: ${list}.`,
    // "Posted" would be a guess when more than one platform is behind.
    category: behind.length === 1 ? 'post' : 'snoozeOnly',
  };
}

function summary(at: Date, week: PlatformWeek[]): Planned {
  const { logged, target } = weekTotals(week);
  const best = bestPlatform(week);
  const tail = best ? `, best platform ${platformName(best)}` : '';
  return {
    id: `summary-${toLocalDate(at)}`,
    at,
    kind: 'summary',
    platformId: null,
    body: `${logged} of ${target} posts this week${tail}.`,
    category: null,
  };
}

/** The counts on a given day, if nothing more is logged: a later week starts from zero. */
function countsOn(date: Date, { now, platforms, weeks }: PlanInput): PlatformWeek[] {
  if (weekStartOf(date, weeks) === weekStartOf(now, weeks)) return platforms;
  return platforms.map((p) => ({ ...p, logged: 0 }));
}

function snoozed(input: PlanInput): Planned | null {
  const { snooze, now } = input;
  if (!snooze || snooze.until <= now) return null;
  const platform = countsOn(snooze.until, input).find((p) => p.id === snooze.platformId);
  if (!platform) return null;
  return {
    id: 'snooze',
    at: snooze.until,
    kind: 'snooze',
    platformId: platform.id,
    body: reminderText(platform, snooze.until, input.weeks),
    category: 'post',
  };
}

/** Every notification still to come in the next 30 days, soonest first. */
export function buildPlan(input: PlanInput): Planned[] {
  const { now, times, on, platforms, weeks } = input;
  if (platforms.length === 0) return [];
  const snooze = snoozed(input);
  // "This evening" and "tomorrow morning" land on a reminder time; one of the two is enough.
  const repeats = (item: Planned) =>
    item.category === 'post' && item.platformId === snooze?.platformId && item.at.getTime() === snooze.at.getTime();
  const planned: (Planned | null)[] = [];
  for (let offset = 0; offset < PLAN_DAYS; offset++) {
    const date = addDays(now, offset);
    const week = countsOn(date, input);
    if (on.daily) planned.push(daily(atTime(date, times.daily), week, weeks));
    if (on.followUp) planned.push(followUp(atTime(date, times.followUp), week, weeks));
    // The summary goes out on the last day of the week.
    if (on.summary && dayNumber(date, weeks) === weekLength(date, weeks)) planned.push(summary(atTime(date, times.summary), week));
  }
  return [snooze, ...planned.filter((item) => item && !repeats(item))]
    .filter((item): item is Planned => item !== null && item.at > now)
    .sort((a, b) => a.at.getTime() - b.at.getTime());
}
