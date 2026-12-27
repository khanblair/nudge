import { differenceInCalendarDays, endOfMonth, format, startOfMonth } from 'date-fns';

import { countByDay, history, type HistoryPost } from '@/data/posts-repo';
import { getPlatforms, installedOn } from '@/data/progress-repo';
import { getWeekRules } from '@/data/week-repo';
import { weekTotals } from '@/domain/pace';
import { platformName, type PlatformId } from '@/domain/setup';
import { daysLeftInWeek, toLocalDate, weekStartOf } from '@/domain/week';
import { currentStreak, loggedOn, sumCounts, weekCounts, weekPlatforms } from '@/features/progress/week-data';

export type Bar = { id: PlatformId; name: string; value: string; share: number; met: boolean };

export type StatsData = {
  posts: HistoryPost[];
  streak: number;
  streakOf: string | null;
  week: { total: string; caption: string; bars: Bar[] };
  month: { total: string; caption: string; bars: Bar[] };
};

export function loadStats(now: Date): StatsData {
  installedOn(now);
  const rules = getWeekRules();
  const week = weekCounts(weekStartOf(now, rules));
  const month = countByDay(toLocalDate(startOfMonth(now)), toLocalDate(endOfMonth(now)));
  const enabled = weekPlatforms(now);
  // A platform turned off still shows its posts, so the bars add up to the total.
  const all = getPlatforms().map(({ id }) => ({
    id,
    name: platformName(id),
    target: enabled.find((p) => p.id === id)?.target ?? 0,
    logged: loggedOn(week, id),
    inMonth: loggedOn(month, id),
  }));
  const streak = currentStreak(now, enabled);
  const totals = weekTotals(all);
  const days = daysLeftInWeek(now, rules);
  const most = Math.max(1, ...all.map((p) => p.inMonth));
  const shown = (count: number, target: number) => target > 0 || count > 0;
  return {
    posts: history(),
    streak: streak.weeks,
    streakOf: streak.platformId ? platformName(streak.platformId) : null,
    week: {
      total: `${totals.logged} of ${totals.target}`,
      caption: `posts this week, ${days} ${days === 1 ? 'day' : 'days'} left`,
      bars: all
        .filter((p) => shown(p.logged, p.target))
        .map((p) => ({
          id: p.id,
          name: p.name,
          value: p.target > 0 ? `${p.logged} of ${p.target}` : String(p.logged),
          share: p.target > 0 ? Math.min(1, p.logged / p.target) : 1,
          met: p.target > 0 && p.logged >= p.target,
        })),
    },
    month: {
      total: String(sumCounts(month)),
      caption: `posts in ${format(now, 'MMMM')}${differenceInCalendarDays(endOfMonth(now), now) > 0 ? ' so far' : ''}`,
      bars: all
        .filter((p) => shown(p.inMonth, p.target))
        .map((p) => ({ id: p.id, name: p.name, value: String(p.inMonth), share: p.inMonth / most, met: false })),
    },
  };
}
