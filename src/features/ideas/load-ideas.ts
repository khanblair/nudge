import pack from '@/content/idea-pack.json';
import { hasKey } from '@/data/ai-repo';
import { listIdeas, usedIdeas, type StoredIdea } from '@/data/ideas-repo';
import { getNiches, getPlatforms } from '@/data/progress-repo';
import { fillTemplate, ideaKey, type Idea, type Template } from '@/domain/ideas';
import { matchesAll, searchWords } from '@/domain/search';
import { platformName, type PlatformId } from '@/domain/setup';

export type Tab = 'ai' | 'saved' | 'pack';

export type IdeasData = {
  platforms: PlatformId[];
  hasKey: boolean;
  ai: StoredIdea[];
  saved: StoredIdea[];
  pack: (Idea & { saved: boolean })[];
};

/** One card per template, niches taken in turn. Posted ones go last. */
function packIdeas(platforms: PlatformId[], stored: StoredIdea[]) {
  const niches = getNiches();
  if (niches.length === 0) return [];
  const used = usedIdeas();
  const saved = new Set(
    stored.filter((i) => i.status === 'saved' && i.templateId).map((i) => ideaKey(i.templateId!, i.niche ?? '')),
  );
  const cards = platforms.flatMap((platform) =>
    (pack as Template[])
      .filter((t) => t.platform === platform)
      .map((template, index) => ({ index, idea: fillTemplate(template, niches[index % niches.length]) })),
  );
  // Platforms take turns down the list instead of ten of one in a row.
  return cards
    .sort((a, b) => a.index - b.index)
    .map(({ idea }) => ({ ...idea, saved: saved.has(ideaKey(idea.templateId, idea.niche)) }))
    .sort((a, b) => Number(used.has(ideaKey(a.templateId, a.niche))) - Number(used.has(ideaKey(b.templateId, b.niche))));
}

export function loadIdeas(): IdeasData {
  const platforms = getPlatforms().filter((p) => p.enabled).map((p) => p.id);
  const stored = listIdeas();
  return {
    platforms,
    hasKey: hasKey(),
    ai: stored.filter((i) => i.source === 'ai' && i.status === 'queued' && !i.usedAt),
    saved: stored.filter((i) => i.status === 'saved'),
    pack: packIdeas(platforms, stored),
  };
}

type Searchable = { platformId: PlatformId | null; hook: string; caption: string; hashtags: string; format: string };

/** The chosen platform's ideas that hold every searched word. */
export function filterIdeas<T extends Searchable>(ideas: T[], platform: PlatformId | null, query: string): T[] {
  const words = searchWords(query);
  return ideas.filter(
    (idea) =>
      (!platform || !idea.platformId || idea.platformId === platform) &&
      matchesAll(words, [
        idea.platformId ? platformName(idea.platformId) : 'Any platform',
        idea.hook,
        idea.caption,
        idea.hashtags,
        idea.format,
      ]),
  );
}
