import type { LocalDate } from '@/domain/week';

import { dataChanged } from './changes';
import { getSetting, setSetting } from './settings-repo';

export const getUpdateCheck = (): boolean => getSetting('update_check') !== '0';

export function setUpdateCheck(on: boolean) {
  setSetting('update_check', on ? '1' : '0');
  dataChanged();
}

export const checkedOn = (): LocalDate | null => getSetting('update_checked_on');

/** The newer version and its release page from the last check, if there was one. */
export function getFoundUpdate(): { version: string; url: string } | null {
  const version = getSetting('update_version');
  const url = getSetting('update_url');
  return version && url ? { version, url } : null;
}

export function saveCheck(date: LocalDate, found: { version: string; url: string } | null) {
  setSetting('update_checked_on', date);
  setSetting('update_version', found?.version ?? '');
  setSetting('update_url', found?.url ?? '');
  dataChanged();
}
