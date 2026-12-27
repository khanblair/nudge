import { getDb } from './db';

/** Unfinished text, one row per input, so it survives the app being closed. */
export function getDraft(key: string): string | null {
  return getDb().getFirstSync<{ text: string }>('SELECT text FROM drafts WHERE key = ?', key)?.text ?? null;
}

export function saveDraft(key: string, text: string) {
  getDb().runSync(
    'INSERT OR REPLACE INTO drafts (key, text, updated_at) VALUES (?, ?, ?)',
    key,
    text,
    new Date().toISOString(),
  );
}

export function clearDraft(key: string) {
  getDb().runSync('DELETE FROM drafts WHERE key = ?', key);
}
