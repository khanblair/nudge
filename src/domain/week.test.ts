import { changeWeekStart, dayNumber, previousWeek, weekDates, weekLength, weekStartOf } from './week';

// Thursday 7 January 2027. Months count from zero.
const thursday = new Date(2027, 0, 7);
const january = (day: number) => new Date(2027, 0, day);

describe('Monday weeks', () => {
  it('start on Monday and last seven days', () => {
    expect(weekStartOf(thursday, [])).toBe('2027-01-04');
    expect(weekDates('2027-01-04', [])).toHaveLength(7);
    expect(previousWeek('2027-01-04', [])).toBe('2026-12-28');
    expect(dayNumber(january(10), [])).toBe(7);
  });
});

describe('a change of first day', () => {
  // Chosen on a Thursday: Saturday comes within the week, Wednesday only in the next.
  const cut = changeWeekStart([], 6, thursday);
  const stretched = changeWeekStart([], 3, thursday);

  it('cuts the running week to the next such day', () => {
    expect(weekDates('2027-01-04', cut)).toHaveLength(5);
    expect(weekStartOf(january(9), cut)).toBe('2027-01-09');
    expect(weekDates('2027-01-09', cut)).toHaveLength(7);
    expect(previousWeek('2027-01-09', cut)).toBe('2027-01-04');
  });

  it('stretches the running week to the next such day', () => {
    expect(weekDates('2027-01-04', stretched)).toHaveLength(9);
    expect(weekStartOf(january(12), stretched)).toBe('2027-01-04');
    expect(weekLength(january(12), stretched)).toBe(9);
    expect(weekStartOf(january(13), stretched)).toBe('2027-01-13');
  });

  it('leaves past weeks where they were', () => {
    expect(weekStartOf(january(1), stretched)).toBe('2026-12-28');
  });

  it('replaces a choice that has not begun, and drops it when set back', () => {
    expect(changeWeekStart(cut, 0, thursday).map((c) => c.from)).toEqual(['2027-01-10']);
    expect(changeWeekStart(cut, 1, thursday)).toEqual([]);
  });

  it('keeps a begun change and adds the next one', () => {
    const twice = changeWeekStart(cut, 1, january(12));
    expect(twice.map((c) => c.from)).toEqual(['2027-01-09', '2027-01-18']);
    expect(weekDates('2027-01-09', twice)).toHaveLength(9);
  });
});
