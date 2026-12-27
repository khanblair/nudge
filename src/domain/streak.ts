import type { PlatformId } from './setup';

export type WeekResult = { target: number; logged: number }[];

export type PlatformResult = { platformId: PlatformId; target: number; logged: number };

/** `platform` keeps one streak per platform, each passed at 80% of its own target. */
export type StreakRule = 'share' | 'all' | 'platform';

const PASS_SHARE = 0.8;

/** Null means the week asked for nothing and is skipped. */
export function weekPasses(week: WeekResult, rule: StreakRule): boolean | null {
  const asked = week.filter((p) => p.target > 0);
  if (asked.length === 0) return null;
  if (rule === 'all') return asked.every((p) => p.logged >= p.target);
  const target = asked.reduce((sum, p) => sum + p.target, 0);
  const counted = asked.reduce((sum, p) => sum + Math.min(p.logged, p.target), 0);
  return counted / target >= PASS_SHARE;
}

/**
 * Weeks in a row that pass, newest first. `current` counts once it passes and never breaks
 * the streak. A per-platform streak is the same call with one platform in each week.
 */
export function countStreak(current: WeekResult, past: WeekResult[], rule: StreakRule): number {
  let streak = weekPasses(current, rule) ? 1 : 0;
  for (const week of past) {
    const passed = weekPasses(week, rule);
    if (passed === null) continue;
    if (!passed) break;
    streak += 1;
  }
  return streak;
}

export function streakLabel(streak: number): string {
  if (streak === 0) return 'No streak yet';
  return `${streak} ${streak === 1 ? 'week' : 'weeks'} streak`;
}

export function platformStreaks(current: PlatformResult[], past: PlatformResult[][]): Map<PlatformId, number> {
  return new Map(
    current.map((now) => {
      const own = past.map((week) => week.filter((p) => p.platformId === now.platformId));
      return [now.platformId, countStreak([now], own, 'platform')];
    }),
  );
}
