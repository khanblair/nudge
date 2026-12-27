import { differenceInCalendarDays, endOfMonth, format, parseISO, startOfMonth } from 'date-fns';

import pack from '@/content/idea-pack.json';
import { isIdeaSaved, usedIdeas } from '@/data/ideas-repo';
import { countByDay, type DayCount } from '@/data/posts-repo';
import { getNiches, installedOn, syncWeekTargets } from '@/data/progress-repo';
import { getSetting } from '@/data/settings-repo';
import { getWeekRules } from '@/data/week-repo';
import { dayState, type DayState } from '@/domain/day';
import { pickIdea, type Idea, type Template } from '@/domain/ideas';
import { isWeekDone, orderByNeed, paceStatus, type PaceStatus } from '@/domain/pace';
import { platformName, type PlatformId } from '@/domain/setup';
import {
  dayNumber,
  weekLength,
  daysLeftInMonth,
  daysLeftInWeek,
  toLocalDate,
  weekDates,
  weekStartOf,
  type LocalDate,
} from '@/domain/week';

import { currentStreak, sumCounts, weekCounts, weekPlatforms } from './week-data';

export type WeekDay = { date: LocalDate; letter: string; number: number; state: DayState; today: boolean };

export type HomePlatform = {
  id: PlatformId;
  name: string;
  target: number;
  logged: number;
  status: PaceStatus;
  /** This platform's own streak, under the per-platform rule. */
  streak: number | null;
};

export type HomeData = {
  dateLabel: string;
  monthName: string;
  daysLeftWeek: number;
  daysLeftMonth: number;
  week: WeekDay[];
  platforms: HomePlatform[];
  done: boolean;
  streak: number;
  streakOf: string | null;
  weekPassed: boolean;
  postsThisWeek: number;
  postsThisMonth: number;
  idea: Idea | null;
  ideaSaved: boolean;
  behindFirst: boolean;
};

const templates = pack as Template[];
function weekStrip(now: Date, installed: LocalDate, counts: DayCount[]): WeekDay[] {
  const today = toLocalDate(now);
  const rules = getWeekRules();
  return weekDates(weekStartOf(now, rules), rules).map((date) => ({
    date,
    letter: format(parseISO(date), 'EEEEE'),
    number: parseISO(date).getDate(),
    state: dayState(date, today, installed, counts.some((row) => row.localDate === date)),
    today: date === today,
  }));
}

function suggestion(now: Date, platform: PlatformId | undefined): Idea | null {
  if (!platform) return null;
  const turn = differenceInCalendarDays(now, new Date(2026, 0, 1)) + Number(getSetting('idea_offset') ?? 0);
  return pickIdea({ templates, niches: getNiches(), platform, used: usedIdeas(), turn });
}

/** Home must open even when the phone is too full to write; the next load saves the targets. */
function trySyncWeekTargets(now: Date) {
  try {
    syncWeekTargets(now);
  } catch (error) {
    console.warn('Weekly targets not saved', error);
  }
}

export function loadHome(now: Date): HomeData {
  trySyncWeekTargets(now);
  const rules = getWeekRules();
  const counts = weekCounts(weekStartOf(now, rules));
  const day = dayNumber(now, rules);
  const length = weekLength(now, rules);
  const ordered = orderByNeed(weekPlatforms(now), day, length);
  const streak = currentStreak(now, ordered);
  const platforms = ordered.map(({ id, target, logged: count }) => ({
    id,
    name: platformName(id),
    target,
    logged: count,
    status: paceStatus(count, target, day, length),
    streak: streak.each?.get(id) ?? null,
  }));
  const idea = suggestion(now, ordered[0]?.id);
  return {
    dateLabel: format(now, 'EEEE d MMMM'),
    monthName: format(now, 'MMMM'),
    daysLeftWeek: daysLeftInWeek(now, rules),
    daysLeftMonth: daysLeftInMonth(now),
    week: weekStrip(now, installedOn(now), counts),
    platforms,
    done: isWeekDone(ordered),
    streak: streak.weeks,
    streakOf: streak.platformId ? platformName(streak.platformId) : null,
    weekPassed: streak.passed,
    postsThisWeek: sumCounts(counts),
    postsThisMonth: sumCounts(countByDay(toLocalDate(startOfMonth(now)), toLocalDate(endOfMonth(now)))),
    idea,
    ideaSaved: idea ? isIdeaSaved(idea) : false,
    behindFirst: getSetting('home_order') === 'behind',
  };
}
