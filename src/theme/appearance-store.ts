import { useSyncExternalStore } from 'react';

import { readAppearance, saveAppearance } from '@/data/appearance-repo';
import { dataChanged } from '@/data/changes';
import { DEFAULT_APPEARANCE, type Appearance } from '@/domain/appearance';

import { loadFonts } from './fonts';

// Read once and kept, so no component reads the database to draw itself.
let current: Appearance | null = null;
const listeners = new Set<() => void>();

export function getAppearance(): Appearance {
  current ??= readAppearance();
  return current;
}

export async function setAppearance(patch: Partial<Appearance>) {
  const next = { ...getAppearance(), ...patch };
  await loadFonts(next.appFont, next.titleFont);
  saveAppearance(patch);
  current = next;
  listeners.forEach((listener) => listener());
  // Home reads its order with its data; no other appearance choice touches data or reminders.
  if (patch.homeOrder) dataChanged();
}

export const resetAppearance = () => setAppearance(DEFAULT_APPEARANCE);

/** Reads the stored choices again, after an import replaced them. */
export async function reloadAppearance() {
  const next = readAppearance();
  // A font that fails to load leaves the phone font, which is still readable.
  await loadFonts(next.appFont, next.titleFont).catch((error) => console.warn('Fonts not loaded', error));
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useAppearance = () => useSyncExternalStore(subscribe, getAppearance);
