import { APPEARANCE_KEYS, parseAppearance, type Appearance } from '@/domain/appearance';
import { PALETTES } from '@/theme/palettes';

import { getDb } from './db';
import { getSetting, setSetting } from './settings-repo';

export const readAppearance = (): Appearance => parseAppearance(getSetting, PALETTES.map((p) => p.id));

export function saveAppearance(patch: Partial<Appearance>) {
  getDb().withTransactionSync(() => {
    for (const [field, value] of Object.entries(patch)) {
      const stored = typeof value === 'boolean' ? (value ? '1' : '0') : value;
      setSetting(APPEARANCE_KEYS[field as keyof Appearance], stored);
    }
  });
}
