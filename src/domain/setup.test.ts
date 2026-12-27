import {
  addNiche,
  blockedReason,
  clampTarget,
  defaultDraft,
  formatTime,
  parseTime,
  weeklyTotal,
} from './setup';

describe('setup rules', () => {
  it('starts with six platforms at two posts each', () => {
    expect(weeklyTotal(defaultDraft().platforms)).toBe(12);
  });

  it('counts only enabled platforms', () => {
    const draft = defaultDraft();
    draft.platforms[0].enabled = false;
    expect(weeklyTotal(draft.platforms)).toBe(10);
  });

  it('blocks step one until a platform is on', () => {
    const draft = defaultDraft();
    expect(blockedReason(0, draft)).toBeNull();
    draft.platforms.forEach((p) => (p.enabled = false));
    expect(blockedReason(0, draft)).toBe('Turn on at least one platform to continue.');
  });

  it('blocks step two until a niche exists', () => {
    expect(blockedReason(1, defaultDraft())).toBe('Add at least one niche to continue.');
    expect(blockedReason(1, { ...defaultDraft(), niches: ['React Native'] })).toBeNull();
  });

  it('trims niches and skips blanks and repeats', () => {
    expect(addNiche([], '  Indie   apps ')).toEqual(['Indie apps']);
    expect(addNiche(['Indie apps'], 'indie APPS')).toEqual(['Indie apps']);
    expect(addNiche(['Indie apps'], '   ')).toEqual(['Indie apps']);
  });

  it('keeps targets in range', () => {
    expect(clampTarget(0)).toBe(1);
    expect(clampTarget(99)).toBe(21);
  });

  it('round trips a time', () => {
    expect(formatTime(9, 5)).toBe('09:05');
    expect(parseTime('19:30')).toEqual({ hour: 19, minute: 30 });
  });
});
