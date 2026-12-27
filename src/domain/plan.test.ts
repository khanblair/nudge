import type { PlatformWeek } from './pace';
import { bestPlatform, weekTotals } from './pace';
import { buildPlan, type PlanInput, type Planned } from './plan';
import { snoozeChoices } from './snooze';

// Thursday 7 January 2027. Months count from zero.
const thursday = (hour: number, minute = 0) => new Date(2027, 0, 7, hour, minute);

const platform = (id: PlatformWeek['id'], logged: number, target = 2): PlatformWeek => ({
  id,
  target,
  logged,
  lastPostedAt: null,
});

const input = (change: Partial<PlanInput> = {}): PlanInput => ({
  now: thursday(8),
  times: { daily: '09:00', followUp: '19:00', summary: '20:00' },
  on: { daily: true, followUp: true, summary: true },
  platforms: [platform('linkedin', 0), platform('youtube', 0), platform('tiktok', 2)],
  snooze: null,
  weeks: [],
  ...change,
});

const find = (plan: Planned[], id: string) => plan.find((item) => item.id === id);

describe('buildPlan', () => {
  it('names the platform furthest behind with the days left', () => {
    const today = find(buildPlan(input()), 'daily-2027-01-07');
    expect(today?.body).toBe('LinkedIn: 2 left, 4 days to go. An idea is ready.');
    expect(today?.category).toBe('post');
    expect(today?.platformId).toBe('linkedin');
  });

  it('leaves out a time that has passed today', () => {
    const plan = buildPlan(input({ now: thursday(10) }));
    expect(find(plan, 'daily-2027-01-07')).toBeUndefined();
    expect(find(plan, 'followup-2027-01-07')).toBeDefined();
    expect(plan[0].at.getTime()).toBeGreaterThan(thursday(10).getTime());
  });

  it('plans 30 daily reminders', () => {
    expect(buildPlan(input()).filter((item) => item.kind === 'daily')).toHaveLength(30);
  });

  it('starts the next week from zero posts', () => {
    const plan = buildPlan(input({ platforms: [platform('linkedin', 2)] }));
    expect(find(plan, 'daily-2027-01-10')?.body).toBe('Week done, 2 of 2 posts. Save an idea for next week.');
    expect(find(plan, 'daily-2027-01-10')?.category).toBeNull();
    expect(find(plan, 'daily-2027-01-11')?.body).toBe('LinkedIn: 2 left, 7 days to go. An idea is ready.');
  });

  it('lists what is still to post, without Posted when several are behind', () => {
    const tonight = find(buildPlan(input()), 'followup-2027-01-07');
    expect(tonight?.body).toBe('Still to post: LinkedIn 2, YouTube 2.');
    expect(tonight?.category).toBe('snoozeOnly');
  });

  it('keeps Posted when one platform is behind', () => {
    const plan = buildPlan(input({ platforms: [platform('linkedin', 0), platform('youtube', 2)] }));
    expect(find(plan, 'followup-2027-01-07')?.category).toBe('post');
  });

  it('drops the follow-up once on pace and keeps the snooze', () => {
    const snooze = { until: thursday(19, 30), platformId: 'linkedin' as const };
    const plan = buildPlan(input({ platforms: [platform('linkedin', 2)], snooze }));
    expect(find(plan, 'followup-2027-01-07')).toBeUndefined();
    expect(find(plan, 'snooze')?.body).toBe('LinkedIn: 2 of 2 this week.');
  });

  it('sends one notification when a snooze lands on the same reminder', () => {
    const snooze = { until: new Date(2027, 0, 8, 9), platformId: 'linkedin' as const };
    const plan = buildPlan(input({ snooze }));
    expect(find(plan, 'snooze')).toBeDefined();
    expect(find(plan, 'daily-2027-01-08')).toBeUndefined();
    expect(find(plan, 'daily-2027-01-09')).toBeDefined();
  });

  it('ignores a snooze that has passed', () => {
    const snooze = { until: thursday(7), platformId: 'linkedin' as const };
    expect(find(buildPlan(input({ snooze })), 'snooze')).toBeUndefined();
  });

  it('sends a summary on Sunday with the best platform', () => {
    const plan = buildPlan(input());
    expect(find(plan, 'summary-2027-01-10')?.body).toBe('2 of 6 posts this week, best platform TikTok.');
    expect(find(plan, 'summary-2027-01-17')?.body).toBe('0 of 6 posts this week.');
    expect(find(plan, 'summary-2027-01-07')).toBeUndefined();
  });

  it('leaves out a reminder that is switched off', () => {
    const plan = buildPlan(input({ on: { daily: false, followUp: true, summary: false } }));
    expect(new Set(plan.map((item) => item.kind))).toEqual(new Set(['followup']));
  });

  it('plans nothing with no platforms', () => {
    expect(buildPlan(input({ platforms: [] }))).toEqual([]);
  });
});

describe('snoozeChoices', () => {
  const times = { daily: '09:00', followUp: '19:00' };

  it('offers an hour, this evening and tomorrow morning', () => {
    const choices = snoozeChoices(thursday(9, 2), times);
    expect(choices.map((c) => c.key)).toEqual(['hour', 'evening', 'morning']);
    expect(choices.map((c) => c.at)).toEqual([thursday(10, 2), thursday(19), new Date(2027, 0, 8, 9)]);
  });

  it('hides an evening that has passed', () => {
    expect(snoozeChoices(thursday(19), times).map((c) => c.key)).toEqual(['hour', 'morning']);
  });
});

describe('week counts', () => {
  it('counts every post against the targets', () => {
    expect(weekTotals([platform('linkedin', 3), platform('x', 1, 0)])).toEqual({ logged: 4, target: 2 });
  });

  it('picks the highest share, then the most posts', () => {
    expect(bestPlatform([platform('linkedin', 1), platform('x', 2, 4), platform('youtube', 0)])).toBe('x');
    expect(bestPlatform([platform('linkedin', 0)])).toBeNull();
  });
});
