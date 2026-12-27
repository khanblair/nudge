import type { PlatformId } from './setup';

export type Effort = 'quick' | 'long';

export type Template = {
  id: string;
  platform: PlatformId;
  format: string;
  effort: Effort;
  hook: string;
  caption: string;
};

export type Idea = {
  templateId: string;
  niche: string;
  platform: PlatformId;
  format: string;
  effort: Effort;
  hook: string;
  caption: string;
  hashtags: string;
};

export const ideaKey = (templateId: string, niche: string) => `${templateId}|${niche.toLowerCase()}`;

/** `React Native` becomes `#ReactNative`. */
export function hashtag(niche: string): string {
  const words = niche.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return words.length ? `#${words.map((w) => w[0].toUpperCase() + w.slice(1)).join('')}` : '';
}

export function fillTemplate(template: Template, niche: string): Idea {
  // The niche is free text, so only the first letter of the result is forced to upper case.
  const put = (text: string) => {
    const filled = text.replaceAll('{topic}', niche);
    return filled.charAt(0).toUpperCase() + filled.slice(1);
  };
  return {
    templateId: template.id,
    niche,
    platform: template.platform,
    format: template.format,
    effort: template.effort,
    hook: put(template.hook),
    caption: put(template.caption),
    hashtags: hashtag(niche),
  };
}

type PickInput = {
  templates: Template[];
  niches: string[];
  platform: PlatformId;
  /** Ideas already posted, keyed by `ideaKey`, with when they were used. */
  used: Map<string, string>;
  /** Moves to the next idea: the day number plus the taps on Another. */
  turn: number;
};

/**
 * One idea for a platform. Every template is used once per niche; when none are left the
 * least recently used ones return. The same input gives the same idea.
 */
export function pickIdea({ templates, niches, platform, used, turn }: PickInput): Idea | null {
  const own = templates.filter((t) => t.platform === platform);
  if (own.length === 0 || niches.length === 0) return null;
  // Niche changes fastest, so Another does not stay on one topic.
  const all = own.flatMap((template) => niches.map((niche) => ({ template, niche })));
  const usedAt = (c: (typeof all)[number]) => used.get(ideaKey(c.template.id, c.niche)) ?? '';
  const fresh = all.filter((c) => !usedAt(c));
  const pool = fresh.length ? fresh : [...all].sort((a, b) => usedAt(a).localeCompare(usedAt(b)));
  // Recycled ideas start from the oldest, so only fresh ones move with the day.
  const chosen = pool[fresh.length ? turn % pool.length : 0];
  return fillTemplate(chosen.template, chosen.niche);
}

export function ideaText(idea: Pick<Idea, 'hook' | 'caption' | 'hashtags'>): string {
  return [idea.hook, idea.caption, idea.hashtags].filter(Boolean).join('\n\n');
}
