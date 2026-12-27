import { DEFAULT_BATCH, MAX_BATCH, MIN_BATCH, PROVIDERS, type AiConfig, type ProviderId } from '@/domain/ai';
import type { PlatformId } from '@/domain/setup';
import type { LocalDate } from '@/domain/week';

import { dataChanged } from './changes';
import { getSetting, setSetting } from './settings-repo';

export const getProvider = (): ProviderId => (getSetting('ai_provider') === 'openrouter' ? 'openrouter' : 'deepseek');

export function getAiConfig(provider: ProviderId = getProvider()): AiConfig {
  const batch = Number(getSetting('ai_batch') ?? DEFAULT_BATCH);
  return {
    provider,
    url: getSetting(`ai_url_${provider}`) ?? PROVIDERS[provider].url,
    model: getSetting(`ai_model_${provider}`) ?? PROVIDERS[provider].model,
    batch: Math.min(MAX_BATCH, Math.max(MIN_BATCH, batch || DEFAULT_BATCH)),
  };
}

export function saveAiConfig(config: AiConfig) {
  setSetting('ai_provider', config.provider);
  setSetting(`ai_url_${config.provider}`, config.url.trim());
  setSetting(`ai_model_${config.provider}`, config.model.trim() || PROVIDERS[config.provider].model);
  setSetting('ai_batch', String(config.batch));
  dataChanged();
}

/** Whether a key is stored. The key itself is never in the database. */
export const hasKey = (provider: ProviderId = getProvider()): boolean => getSetting(`ai_key_saved_${provider}`) === '1';

export function setHasKey(provider: ProviderId, saved: boolean) {
  setSetting(`ai_key_saved_${provider}`, saved ? '1' : '0');
  dataChanged();
}

export const refilledOn = (platform: PlatformId): LocalDate | null => getSetting(`refill_${platform}`);
export const markRefill = (platform: PlatformId, date: LocalDate) => setSetting(`refill_${platform}`, date);
export const clearRefill = (platform: PlatformId) => setSetting(`refill_${platform}`, '');
