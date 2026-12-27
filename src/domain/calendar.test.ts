import { calendarLook, monthGrid } from './calendar';
import { linkHost, markWords, matchesAll, searchWords } from './search';

const january = new Date(2027, 0, 1);
const look = (date: string, posted = false) => calendarLook(date, january, '2027-01-07', '2027-01-02', posted);

describe('monthGrid', () => {
  it('covers the month in whole weeks starting on Monday', () => {
    const days = monthGrid(january, 1);
    expect(days).toHaveLength(35);
    expect([days[0], days[34]]).toEqual(['2026-12-28', '2027-01-31']);
  });

  it('takes six weeks when the month needs them', () => {
    expect(monthGrid(new Date(2027, 7, 1), 1)).toHaveLength(42);
  });
});

describe('calendarLook', () => {
  it('marks posted, missed and upcoming days', () => {
    expect(look('2027-01-04', true)).toBe('posted');
    expect(look('2027-01-04')).toBe('missed');
    expect(look('2027-01-07')).toBe('upcoming');
    expect(look('2027-01-20')).toBe('upcoming');
  });

  it('leaves other months and days before the install unmarked', () => {
    expect(look('2026-12-31')).toBe('plain');
    expect(look('2027-01-01')).toBe('plain');
    expect(look('2027-01-01', true)).toBe('posted');
  });
});

describe('search', () => {
  it('needs every word, in any field', () => {
    const words = searchWords('  LinkedIn reminders ');
    expect(matchesAll(words, ['LinkedIn', 'Exact alarms keep reminders on time', null])).toBe(true);
    expect(matchesAll(words, ['LinkedIn', 'No alarms here'])).toBe(false);
  });

  it('marks the words it found', () => {
    expect(markWords('Keep Reminders on', ['reminders'])).toEqual([
      { text: 'Keep ', hit: false },
      { text: 'Reminders', hit: true },
      { text: ' on', hit: false },
    ]);
  });

  it('shortens a link to its site', () => {
    expect(linkHost('https://www.facebook.com/posts/1?x=2')).toBe('facebook.com');
    expect(linkHost('x.com/a')).toBe('x.com');
  });
});
