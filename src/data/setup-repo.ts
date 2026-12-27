import type { SetupDraft } from '@/domain/setup';

import { getDb } from './db';

function getSetting(key: string): string | null {
  const row = getDb().getFirstSync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    key,
  );
  return row?.value ?? null;
}

function setSetting(key: string, value: string) {
  getDb().runSync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
}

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
