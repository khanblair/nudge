import pack from '@/content/idea-pack.json';

import { hashtag, ideaKey, ideaText, pickIdea, type Template } from './ideas';
import { PLATFORMS } from './setup';

const templates = pack as Template[];
const one = { templates, niches: ['React Native'], platform: 'x' as const, used: new Map<string, string>() };

describe('idea pack', () => {
  it('has unique ids, a known platform and filled fields', () => {
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
    for (const t of templates) {
      expect(PLATFORMS.map((p) => p.id)).toContain(t.platform);
      expect(['quick', 'long']).toContain(t.effort);
      expect(t.hook && t.caption && t.format).toBeTruthy();
    }
  });

  it('has at least 8 templates per platform, each naming the topic', () => {
    for (const { id } of PLATFORMS) {
      expect(templates.filter((t) => t.platform === id).length).toBeGreaterThanOrEqual(8);
    }
    expect(templates.every((t) => t.hook.includes('{topic}'))).toBe(true);
  });
});

describe('pickIdea', () => {
  it('fills the topic and keeps the same idea for the same turn', () => {
    const idea = pickIdea({ ...one, turn: 0 });
    expect(idea?.hook).toContain('React Native');
    expect(ideaText(idea!)).toContain('#ReactNative');
    expect(pickIdea({ ...one, turn: 0 })).toEqual(idea);
    expect(pickIdea({ ...one, turn: 1 })?.templateId).not.toBe(idea?.templateId);
  });

  it('skips used ideas, then returns the oldest one', () => {
    const own = templates.filter((t) => t.platform === 'x');
    const used = new Map(own.map((t, i) => [ideaKey(t.id, 'React Native'), `2027-01-0${i + 1}`]));
    expect(pickIdea({ ...one, used, turn: 5 })?.templateId).toBe(own[0].id);
    used.delete(ideaKey(own[3].id, 'React Native'));
    expect(pickIdea({ ...one, used, turn: 5 })?.templateId).toBe(own[3].id);
  });

  it('gives nothing without a niche', () => {
    expect(pickIdea({ ...one, niches: [], turn: 0 })).toBeNull();
  });

  it('makes hashtags from free text', () => {
    expect(hashtag('indie apps')).toBe('#IndieApps');
    expect(hashtag('!!')).toBe('');
  });
});
