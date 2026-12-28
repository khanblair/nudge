import { BACKUP_FORMAT, BACKUP_KEYS, type Backup } from '@/domain/backup';

import { getDb } from './db';
import { getSetting, setSetting } from './settings-repo';

const rows = <T>(sql: string) => getDb().getAllSync<T>(sql);
const marks = (n: number) => Array(n).fill('?').join(', ');

/** Everything a backup holds. The AI key is not in the database at all. */
export function readBackup(now = new Date()): Backup {
  return {
    app: 'nudge',
    format: BACKUP_FORMAT,
    createdAt: now.toISOString(),
    platforms: rows('SELECT id, enabled, target, sort_order FROM platforms ORDER BY sort_order'),
    niches: rows('SELECT id, name FROM niches ORDER BY id'),
    settings: rows<{ key: string; value: string }>('SELECT key, value FROM settings ORDER BY key').filter((row) =>
      BACKUP_KEYS.includes(row.key),
    ),
    posts: rows(
      'SELECT id, platform_id, posted_at, local_date, link, note, idea_id, created_at FROM posts ORDER BY id',
    ),
    weekTargets: rows('SELECT week_start, platform_id, target FROM week_targets ORDER BY week_start, platform_id'),
    ideas: rows(
      `SELECT id, platform_id, source, status, hook, format, caption, hashtags, effort, template_id, niche,
         created_at, used_at FROM ideas ORDER BY id`,
    ),
    drafts: rows('SELECT key, text, updated_at FROM drafts ORDER BY key'),
  };
}

const TABLES = {
  platforms: 'platforms',
  niches: 'niches',
  settings: 'settings',
  posts: 'posts',
  weekTargets: 'week_targets',
  ideas: 'ideas',
  drafts: 'drafts',
} as const;

/** Column names come from the schema's keys, never from the file: zod drops unknown ones. */
function insert(table: string, row: Record<string, string | number | null>) {
  const columns = Object.keys(row);
  getDb().runSync(
    `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${marks(columns.length)})`,
    ...columns.map((column) => row[column]),
  );
}

/** All or nothing. Settings that stay with the phone are not touched. */
export function replaceWithBackup(backup: Backup) {
  const db = getDb();
  db.withTransactionSync(() => {
    for (const table of Object.values(TABLES)) {
      if (table !== 'settings') db.runSync(`DELETE FROM ${table}`);
    }
    // A waiting "Posted?" question would point at an idea that is gone.
    db.runSync('DELETE FROM pending_post');
    db.runSync(`DELETE FROM settings WHERE key IN (${marks(BACKUP_KEYS.length)})`, ...BACKUP_KEYS);
    for (const [field, table] of Object.entries(TABLES)) {
      for (const row of backup[field as keyof typeof TABLES]) insert(table, row);
    }
  });
}

export function phoneCounts(): { posts: number; saved: number } {
  const count = (sql: string) => getDb().getFirstSync<{ n: number }>(sql)?.n ?? 0;
  return {
    posts: count('SELECT COUNT(*) AS n FROM posts'),
    saved: count(`SELECT COUNT(*) AS n FROM ideas WHERE status = 'saved'`),
  };
}

export type BackupState = {
  auto: boolean;
  folder: string | null;
  /** The automatic file this install wrote last. Only that one is ever removed. */
  file: string | null;
  last: string | null;
  /** Fingerprint of what that file holds. */
  mark: string | null;
  failed: boolean;
};

export function getBackupState(): BackupState {
  return {
    auto: getSetting('backup_auto') === '1',
    folder: getSetting('backup_folder') || null,
    file: getSetting('backup_file') || null,
    last: getSetting('backup_last') || null,
    mark: getSetting('backup_mark') || null,
    failed: getSetting('backup_failed') === '1',
  };
}

export function saveBackupState(patch: Partial<BackupState>) {
  for (const [field, value] of Object.entries(patch)) {
    setSetting(`backup_${field}`, typeof value === 'boolean' ? (value ? '1' : '0') : (value ?? ''));
  }
}
