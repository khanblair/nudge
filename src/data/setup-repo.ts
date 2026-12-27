import type { SetupDraft } from '@/domain/setup';

import { getDb } from './db';
import { getSetting, setSetting } from './settings-repo';

export function isIntroSeen(): boolean {
  return getSetting('intro_seen') === '1';
}

export function markIntroSeen() {
  setSetting('intro_seen', '1');
}

export function isSetupDone(): boolean {
  return getSetting('setup_done') === '1';
}

export function saveSetup(draft: SetupDraft) {
  const db = getDb();
  db.withTransactionSync(() => {
    draft.platforms.forEach((p, order) => {
      db.runSync(
        'INSERT OR REPLACE INTO platforms (id, enabled, target, sort_order) VALUES (?, ?, ?, ?)',
        p.id,
        p.enabled ? 1 : 0,
        p.target,
        order,
      );
    });
    db.runSync('DELETE FROM niches');
    draft.niches.forEach((name) => db.runSync('INSERT INTO niches (name) VALUES (?)', name));
    setSetting('reminder_time', draft.times.daily);
    setSetting('followup_time', draft.times.followUp);
    setSetting('summary_time', draft.times.summary);
    setSetting('setup_done', '1');
  });
}
