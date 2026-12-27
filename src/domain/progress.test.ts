import { dayState } from './day';
import { isWeekDone, orderByNeed, paceStatus, type PlatformWeek } from './pace';
import { countStreak, weekPasses } from './streak';
import { dayNumber, daysLeftInMonth, daysLeftInWeek, previousWeek, weekDates, weekStartOf } from './week';

const thursday = new Date(2027, 0, 7, 9, 12);
const row = (id: PlatformWeek['id'], logged: number, lastPostedAt: string | null = null): PlatformWeek => ({
  id,
  target: 2,
  logged,
  lastPostedAt,
});

describe('week', () => {
  it('matches the board for Thursday 7 January 2027', () => {
    expect(weekStartOf(thursday, [])).toBe('2027-01-04');
    expect(dayNumber(thursday, [])).toBe(4);
    expect(daysLeftInWeek(thursday, [])).toBe(4);
    expect(daysLeftInMonth(thursday)).toBe(25);
  });

  it('keeps Sunday in the week that started on Monday', () => {
    const sunday = new Date(2027, 0, 10, 23, 59);
    expect(weekStartOf(sunday, [])).toBe('2027-01-04');
    expect(daysLeftInWeek(sunday, [])).toBe(1);
    expect(weekStartOf(new Date(2027, 0, 11, 0, 0), [])).toBe('2027-01-11');
  });

  it('crosses the year end', () => {
    const newYearsEve = new Date(2026, 11, 31, 12, 0);
    expect(weekStartOf(newYearsEve, [])).toBe('2026-12-28');
    expect(daysLeftInMonth(newYearsEve)).toBe(1);
    expect(weekDates('2026-12-28', [])[6]).toBe('2027-01-03');
    expect(previousWeek('2027-01-04', [])).toBe('2026-12-28');
  });
});

describe('pace', () => {
  it('is behind from the first day the share is due', () => {
    expect(paceStatus(0, 2, 3, 7)).toBe('on-pace');
    expect(paceStatus(0, 2, 4, 7)).toBe('behind');
    expect(paceStatus(0, 3, 3, 7)).toBe('behind');
    expect(paceStatus(0, 7, 1, 7)).toBe('behind');
    expect(paceStatus(2, 2, 7, 7)).toBe('met');
  });

  it('orders behind first, then gap, then the longest wait', () => {
    const order = orderByNeed([row('tiktok', 2), row('x', 1), row('linkedin', 0), row('youtube', 0)], 4, 7);
    expect(order.map((p) => p.id)).toEqual(['linkedin', 'youtube', 'x', 'tiktok']);
    const met = [row('linkedin', 2, '2027-01-06T10:00:00Z'), row('instagram', 2, '2027-01-04T10:00:00Z')];
    expect(orderByNeed(met, 4, 7)[0].id).toBe('instagram');
    expect(isWeekDone(met)).toBe(true);
    expect(isWeekDone([row('x', 1)])).toBe(false);
  });
});

describe('streak', () => {
  const week = (...logged: number[]) => logged.map((n) => ({ target: 2, logged: n }));

  it.each([
    ['10 of 12 passes the share rule', week(2, 2, 2, 2, 2, 0), 'share', true],
    ['9 of 12 fails it', week(2, 2, 2, 2, 1, 0), 'share', false],
    ['extra posts do not cover another platform', week(4, 4, 4, 0, 0, 0), 'share', false],
    ['every target', week(2, 2, 2, 2, 2, 1), 'all', false],
    ['no targets is skipped', [{ target: 0, logged: 0 }], 'share', null],
  ] as const)('%s', (_name, input, rule, expected) => {
    expect(weekPasses([...input], rule)).toBe(expected);
  });

  it('counts the running week only once it passes', () => {
    const passed = week(2, 2);
    const failed = week(0, 0);
    expect(countStreak(failed, [passed, failed, passed], 'share')).toBe(1);
    expect(countStreak(passed, [passed], 'share')).toBe(2);
    expect(countStreak(failed, [[{ target: 0, logged: 0 }], passed], 'share')).toBe(1);
  });
});

describe('day state', () => {
  it('is missed only for past days since install with no post', () => {
    expect(dayState('2027-01-06', '2027-01-07', '2027-01-04', false)).toBe('missed');
    expect(dayState('2027-01-07', '2027-01-07', '2027-01-04', false)).toBe('open');
    expect(dayState('2027-01-03', '2027-01-07', '2027-01-04', false)).toBe('open');
    expect(dayState('2027-01-03', '2027-01-07', '2027-01-04', true)).toBe('posted');
  });
});
