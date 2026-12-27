import { countByDay, lastPostedByPlatform, type DayCount } from '@/data/posts-repo';
import { getStreakRule } from '@/data/preferences-repo';
import { getWeekRules } from '@/data/week-repo';
import { getPlatforms, getWeekTargets } from '@/data/progress-repo';
import type { PlatformWeek } from '@/domain/pace';
import type { PlatformId } from '@/domain/setup';
import { countStreak, platformStreaks, weekPasses, type PlatformResult } from '@/domain/streak';
import { previousWeek, weekDates, weekStartOf, type LocalDate } from '@/domain/week';

export const sumCounts = (rows: DayCount[]) => rows.reduce((total, row) => total + row.count, 0);

export const loggedOn = (rows: DayCount[], id: PlatformId) => sumCounts(rows.filter((row) => row.platformId === id));

/** Post counts for the week that starts on `weekStart`, by platform and day. */
export function weekCounts(weekStart: LocalDate): DayCount[] {
  const dates = weekDates(weekStart, getWeekRules());
  return countByDay(weekStart, dates[dates.length - 1]);
}

/** The enabled platforms in the order set up, with what this week holds. */
export function weekPlatforms(now: Date): PlatformWeek[] {
  const counts = weekCounts(weekStartOf(now, getWeekRules()));
  const last = lastPostedByPlatform();
  return getPlatforms()
    .filter((p) => p.enabled)
    .map((p) => ({ id: p.id, target: p.target, logged: loggedOn(counts, p.id), lastPostedAt: last.get(p.id) ?? null }));
}

/** Saved weeks before this one, newest first, until the first week with no saved targets. */
function pastWeeks(current: LocalDate): PlatformResult[][] {
  const weeks: PlatformResult[][] = [];
  const rules = getWeekRules();
  for (let week = previousWeek(current, rules); ; week = previousWeek(week, rules)) {
    const targets = getWeekTargets(week);
    if (targets.length === 0) return weeks;
    const counts = weekCounts(week);
    weeks.push(
      targets.map((t) => ({ platformId: t.platformId, target: t.target, logged: loggedOn(counts, t.platformId) })),
    );
  }
}

export type Streak = {
  weeks: number;
  /** This week already counts. */
  passed: boolean;
  /** Whose streak `weeks` is, when each platform has its own. */
  platformId: PlatformId | null;
  each: Map<PlatformId, number> | null;
};

export function currentStreak(now: Date, platforms: PlatformWeek[]): Streak {
  const rule = getStreakRule();
  const result = platforms.map(({ id, target, logged }) => ({ platformId: id, target, logged }));
  const past = pastWeeks(weekStartOf(now, getWeekRules()));
  if (rule !== 'platform') {
    const passed = weekPasses(result, rule) === true;
    return { weeks: countStreak(result, past, rule), passed, platformId: null, each: null };
  }
  // The headline shows the longest of the platform streaks.
  const each = platformStreaks(result, past);
  const best = [...each].sort((a, b) => b[1] - a[1])[0];
  const own = result.filter((p) => p.platformId === best?.[0]);
  return { weeks: best?.[1] ?? 0, passed: weekPasses(own, rule) === true, platformId: best?.[1] ? best[0] : null, each };
}
