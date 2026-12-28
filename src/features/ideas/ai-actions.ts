import { useSyncExternalStore } from 'react';

import { clearRefill, getAiConfig, hasKey, markRefill, refilledOn, setHasKey } from '@/data/ai-repo';
import { addAiIdeas, unusedAiCount } from '@/data/ideas-repo';
import { getGoals, getStyles } from '@/data/preferences-repo';
import { getNiches, getPlatforms } from '@/data/progress-repo';
import {
  AiError,
  cardsPrompt,
  eachBatch,
  eventsPrompt,
  hostOf,
  ideasPrompt,
  improvePrompt,
  NOT_SENT,
  parseCards,
  parseEventIdeas,
  parseIdeas,
  parseRewrite,
  REFILL_BELOW,
  type AiConfig,
  type AiFailure,
  type Context,
} from '@/domain/ai';
import type { PlatformId } from '@/domain/setup';
import { toLocalDate } from '@/domain/week';
import { chat, TEST_TIMEOUT_MS } from '@/services/ai';
import { readKey } from '@/services/secrets';

const context = (): Context => ({ niches: getNiches(), goals: getGoals(), styles: getStyles() });

export const failureOf = (error: unknown): AiFailure => (error instanceof AiError ? error.reason : 'bad-reply');

/** The stored key for this address, or the reason it cannot be used. */
export async function keyFor(config: AiConfig): Promise<string> {
  const host = hostOf(config.url);
  if (!host) throw new AiError('insecure');
  const stored = await readKey(config.provider);
  if (!stored) {
    setHasKey(config.provider, false);
    throw new AiError('no-key');
  }
  if (stored.host !== host) throw new AiError('host-changed');
  return stored.key;
}

async function ask(prompt: (config: AiConfig) => Parameters<typeof chat>[2]): Promise<string> {
  const config = getAiConfig();
  return chat(config, await keyFor(config), prompt(config));
}

/** Sends one tiny request and returns how long the answer took. */
export async function testConnection(config: AiConfig, key: string): Promise<number> {
  const started = Date.now();
  await chat(config, key, [{ role: 'user', content: 'Reply with the word ok.' }], fetch, TEST_TIMEOUT_MS);
  return Date.now() - started;
}

export async function makeCards(thought: string) {
  const platforms = getPlatforms().filter((p) => p.enabled).map((p) => p.id);
  return parseCards(await ask(() => cardsPrompt(context(), thought, platforms)), platforms);
}

export async function makeEventIdeas(titles: string[]) {
  const platforms = getPlatforms().filter((p) => p.enabled).map((p) => p.id);
  return parseEventIdeas(await ask(() => eventsPrompt(context(), titles, platforms)), titles.length, platforms);
}

export async function improve(text: string, platformId: PlatformId | null) {
  return parseRewrite(await ask(() => improvePrompt(context(), text, platformId)), platformId);
}

// The batch request is shared, so the Ideas screen also shows the refill started at launch.
type Status = { busy: boolean; failure: AiFailure | null };
let status: Status = { busy: false, failure: null };
const listeners = new Set<() => void>();

function setStatus(next: Status) {
  status = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useAiStatus = () => useSyncExternalStore(subscribe, () => status);

async function fetchBatch(platform: PlatformId) {
  const reply = await ask((config) => ideasPrompt(context(), platform, config.batch));
  addAiIdeas(platform, parseIdeas(reply, platform));
}

async function runBatches(platforms: PlatformId[], run: (platform: PlatformId) => Promise<void>) {
  if (status.busy) return;
  setStatus({ busy: true, failure: null });
  const failure = await eachBatch(platforms, run, failureOf);
  if (failure) console.warn('Ideas not fetched', failure);
  setStatus({ busy: false, failure });
}

/** One batch for each platform given, saved as it arrives. */
export const getIdeas = (platforms: PlatformId[]) => runBatches(platforms, fetchBatch);

/** The platforms running out of AI ideas. */
export const runningLow = (): PlatformId[] =>
  getPlatforms()
    .filter((p) => p.enabled && unusedAiCount(p.id) < REFILL_BELOW)
    .map((p) => p.id);

/** On opening the app: each low platform is asked for at most once a day. */
export async function refillIfNeeded() {
  if (!hasKey() || status.busy) return;
  const today = toLocalDate(new Date());
  const due = runningLow().filter((platform) => refilledOn(platform) !== today);
  if (due.length === 0) return;
  await runBatches(due, async (platform) => {
    // Marked just before its own request, so platforms not reached stay due.
    markRefill(platform, today);
    try {
      await fetchBatch(platform);
    } catch (error) {
      if (NOT_SENT.includes(failureOf(error))) clearRefill(platform);
      throw error;
    }
  });
}
