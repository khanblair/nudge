import type { PlatformId } from './setup';

export type PlatformWeek = {
  id: PlatformId;
  target: number;
  logged: number;
  /** ISO time of the newest post ever, or null. */
  lastPostedAt: string | null;
};

export type PaceStatus = 'met' | 'behind' | 'on-pace';

/** `day` of a week `length` days long. */
export function paceStatus(logged: number, target: number, day: number, length: number): PaceStatus {
  if (logged >= target) return 'met';
  return logged < Math.floor((target * day) / length) ? 'behind' : 'on-pace';
}

const gap = (p: PlatformWeek) => Math.max(0, p.target - p.logged);

/**
 * Behind platforms first, then the largest gap, then the longest time since the last post.
 * Ties keep the given list order. The first item is the one to suggest.
 */
export function orderByNeed(platforms: PlatformWeek[], day: number, length: number): PlatformWeek[] {
  const behind = (p: PlatformWeek) => (paceStatus(p.logged, p.target, day, length) === 'behind' ? 1 : 0);
  return [...platforms].sort(
    (a, b) =>
      behind(b) - behind(a) || gap(b) - gap(a) || (a.lastPostedAt ?? '').localeCompare(b.lastPostedAt ?? ''),
  );
}

export const isWeekDone = (platforms: PlatformWeek[]): boolean =>
  platforms.length > 0 && platforms.every((p) => p.logged >= p.target);

type Count = { id: PlatformId; target: number; logged: number };

/** "N of M" for a week: every post counts, against the targets of the platforms that have one. */
export function weekTotals(platforms: Count[]): { logged: number; target: number } {
  return platforms.reduce(
    (total, p) => ({ logged: total.logged + p.logged, target: total.target + p.target }),
    { logged: 0, target: 0 },
  );
}

/** The platform with the highest share of its target, or null before the first post. Ties keep list order. */
export function bestPlatform(platforms: Count[]): PlatformId | null {
  const share = (p: Count) => p.logged / p.target;
  const posted = platforms.filter((p) => p.target > 0 && p.logged > 0);
  const best = posted.sort((a, b) => share(b) - share(a) || b.logged - a.logged)[0];
  return best?.id ?? null;
}
