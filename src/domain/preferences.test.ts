import { listed, moved, parseChoices, STYLES } from './preferences';
import { countStreak, platformStreaks } from './streak';

describe('preferences', () => {
  it('keeps only known choices, in their listed order', () => {
    expect(parseChoices('Casual|Loud|Funny', STYLES, ['Honest'])).toEqual(['Funny', 'Casual']);
    expect(parseChoices('', STYLES, ['Honest'])).toEqual([]);
    expect(parseChoices(null, STYLES, ['Honest'])).toEqual(['Honest']);
  });

  it('writes a list as words', () => {
    expect(listed(['Honest'])).toBe('honest');
    expect(listed(['Funny', 'Honest', 'Casual'])).toBe('funny, honest and casual');
  });

  it('moves one item and holds it inside the list', () => {
    expect(moved(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moved(['a', 'b', 'c'], 2, -4)).toEqual(['c', 'a', 'b']);
  });
});

describe('platformStreaks', () => {
  const week = (linkedin: number, x: number) => [
    { platformId: 'linkedin' as const, target: 2, logged: linkedin },
    { platformId: 'x' as const, target: 2, logged: x },
  ];

  it('counts each platform on its own', () => {
    const streaks = platformStreaks(week(2, 0), [week(2, 2), week(2, 0)]);
    expect(streaks.get('linkedin')).toBe(3);
    expect(streaks.get('x')).toBe(1);
  });

  it('breaks both rules for the whole week when one platform is far behind', () => {
    expect(countStreak(week(2, 0), [week(2, 0)], 'share')).toBe(0);
  });
});
