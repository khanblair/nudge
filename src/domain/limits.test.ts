import pack from '@/content/idea-pack.json';

import { ideaText, pickIdea, type Template } from './ideas';
import { POST_LIMITS, postLength } from './limits';

describe('post length', () => {
  it('counts characters, not UTF-16 units', () => {
    expect(postLength('linkedin', 'ab👍')).toBe(3);
  });

  it('counts the X way', () => {
    expect(postLength('x', 'a'.repeat(280))).toBe(POST_LIMITS.x);
    expect(postLength('x', 'ab👍')).toBe(4);
    expect(postLength('x', '★★')).toBe(4);
    expect(postLength('x', `see https://example.com/${'p'.repeat(100)}`)).toBe(27);
  });
});

describe('idea pack', () => {
  // The longest niche setup accepts.
  const niche = 'n'.repeat(40);

  it.each(pack as Template[])('$id fits its platform', (template) => {
    const idea = pickIdea({
      templates: [template],
      niches: [niche],
      platform: template.platform,
      used: new Map(),
      turn: 0,
    });
    expect(idea && postLength(template.platform, ideaText(idea))).toBeLessThanOrEqual(POST_LIMITS[template.platform]);
  });
});
