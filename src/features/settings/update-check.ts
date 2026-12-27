import Constants from 'expo-constants';

import { checkedOn, getFoundUpdate, getUpdateCheck, saveCheck } from '@/data/updates-repo';
import { isNewer } from '@/domain/version';
import { toLocalDate } from '@/domain/week';
import { checkForUpdate, type Update } from '@/services/updates';

export const VERSION = Constants.expoConfig?.version ?? '0.0.0';

/** The saved newer version, unless it has been installed since. */
export function availableUpdate() {
  const found = getFoundUpdate();
  return found && isNewer(found.version, VERSION) ? found : null;
}

export async function checkNow(): Promise<Update> {
  const result = await checkForUpdate(VERSION);
  if (result.status !== 'failed') {
    saveCheck(toLocalDate(new Date()), result.status === 'newer' ? result : null);
  }
  return result;
}

/** At most once a day, and silent when it fails. */
export async function checkDaily() {
  if (getUpdateCheck() && checkedOn() !== toLocalDate(new Date())) await checkNow();
}
