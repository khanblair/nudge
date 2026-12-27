import * as SecureStore from 'expo-secure-store';

import type { ProviderId } from '@/domain/ai';

/** A key is kept with the host it was typed for, and is never sent anywhere else. */
export type StoredKey = { key: string; host: string };

const name = (provider: ProviderId) => `ai_key_${provider}`;

export async function saveKey(provider: ProviderId, stored: StoredKey) {
  await SecureStore.setItemAsync(name(provider), JSON.stringify(stored));
}

export async function readKey(provider: ProviderId): Promise<StoredKey | null> {
  const value = await SecureStore.getItemAsync(name(provider));
  return value ? (JSON.parse(value) as StoredKey) : null;
}

export async function deleteKey(provider: ProviderId) {
  await SecureStore.deleteItemAsync(name(provider));
}
