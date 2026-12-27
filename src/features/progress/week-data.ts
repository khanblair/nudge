import { countByDay, lastPostedByPlatform, type DayCount } from '@/data/posts-repo';
import { getPlatforms, getWeekTargets } from '@/data/progress-repo';
import type { PlatformWeek } from '@/domain/pace';
import type { PlatformId } from '@/domain/setup';
import { countStreak, type WeekResult } from '@/domain/streak';
import { previousWeek, weekDates, weekStartOf, type LocalDate } from '@/domain/week';

export const sumCounts = (rows: DayCount[]) => rows.reduce((total, row) => total + row.count, 0);

export const loggedOn = (rows: DayCount[], id: PlatformId) => sumCounts(rows.filter((row) => row.platformId === id));

/** Post counts for the week that starts on `weekStart`, by platform and day. */
export function weekCounts(weekStart: LocalDate): DayCount[] {
  return countByDay(weekStart, weekDates(weekStart)[6] ?? weekStart);
}

/** The enabled platforms in the order set up, with what this week holds. */
export function weekPlatforms(now: Date): PlatformWeek[] {
  const counts = weekCounts(weekStartOf(now));
  const last = lastPostedByPlatform();
  return getPlatforms()
    .filter((p) => p.enabled)
    .map((p) => ({ id: p.id, target: p.target, logged: loggedOn(counts, p.id), lastPostedAt: last.get(p.id) ?? null }));
}

/** Saved weeks before this one, newest first, until the first week with no saved targets. */
function pastWeeks(current: LocalDate): WeekResult[] {
  const weeks: WeekResult[] = [];
  for (let week = previousWeek(current); ; week = previousWeek(week)) {
    const targets = getWeekTargets(week);
    if (targets.length === 0) return weeks;
    const counts = weekCounts(week);
    weeks.push(targets.map((t) => ({ target: t.target, logged: loggedOn(counts, t.platformId) })));
  }
}

export function currentStreak(now: Date, platforms: PlatformWeek[]): number {
  const result = platforms.map(({ target, logged }) => ({ target, logged }));
  return countStreak(result, pastWeeks(weekStartOf(now)), 'share');
}
