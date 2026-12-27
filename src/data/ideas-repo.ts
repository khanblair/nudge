import type { Idea } from '@/domain/ideas';
import { ideaKey } from '@/domain/ideas';
import type { PlatformId } from '@/domain/setup';

import { dataChanged } from './changes';
import { getDb } from './db';

const PENDING_HOURS = 24;

export function usedIdeas(): Map<string, string> {
  const rows = getDb().getAllSync<{ templateId: string; niche: string; usedAt: string }>(
    `SELECT template_id AS templateId, niche, used_at AS usedAt FROM ideas
     WHERE used_at IS NOT NULL AND template_id IS NOT NULL ORDER BY used_at`,
  );
  return new Map(rows.map((row) => [ideaKey(row.templateId, row.niche), row.usedAt]));
}

function findRow(idea: Idea) {
  return getDb().getFirstSync<{ id: number; status: string }>(
    'SELECT id, status FROM ideas WHERE template_id = ? AND niche = ?',
    idea.templateId,
    idea.niche,
  );
}

function insertRow(idea: Idea, status: 'queued' | 'saved'): number {
  return getDb().runSync(
    `INSERT INTO ideas (platform_id, source, status, hook, format, caption, hashtags, effort,
       template_id, niche, created_at) VALUES (?, 'pack', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    idea.platform,
    status,
    idea.hook,
    idea.format,
    idea.caption,
    idea.hashtags,
    idea.effort,
    idea.templateId,
    idea.niche,
    new Date().toISOString(),
  ).lastInsertRowId;
}

export const isIdeaSaved = (idea: Idea): boolean => findRow(idea)?.status === 'saved';

export function toggleSaved(idea: Idea): boolean {
  const row = findRow(idea);
  const saved = row?.status !== 'saved';
  if (!row) insertRow(idea, 'saved');
  else getDb().runSync('UPDATE ideas SET status = ? WHERE id = ?', saved ? 'saved' : 'queued', row.id);
  dataChanged();
  return saved;
}

export type Pending = { ideaId: number; platformId: PlatformId; openedAt: string; hook: string };

/** Saved before leaving the app, so the question survives Android closing it. */
export function setPending(idea: Idea) {
  const id = findRow(idea)?.id ?? insertRow(idea, 'queued');
  getDb().runSync(
    'INSERT OR REPLACE INTO pending_post (id, idea_id, platform_id, opened_at) VALUES (1, ?, ?, ?)',
    id,
    idea.platform,
    new Date().toISOString(),
  );
}

export function getPending(now: Date): Pending | null {
  const row = getDb().getFirstSync<Pending>(
    `SELECT p.idea_id AS ideaId, p.platform_id AS platformId, p.opened_at AS openedAt, i.hook
     FROM pending_post p JOIN ideas i ON i.id = p.idea_id`,
  );
  if (!row) return null;
  // An old question is left in place, not deleted: reading Home must not need a write.
  return now.getTime() - new Date(row.openedAt).getTime() < PENDING_HOURS * 3600_000 ? row : null;
}

export function clearPending() {
  getDb().runSync('DELETE FROM pending_post');
}

/** Called inside the transaction that saves the post, so a failed save keeps the question. */
export function answerPending(ideaId: number) {
  getDb().runSync('DELETE FROM pending_post WHERE idea_id = ?', ideaId);
}

/** Called inside the transaction that saves the post. A bookmark stays. */
export function markUsed(ideaId: number, usedAt: string) {
  getDb().runSync(
    `UPDATE ideas SET used_at = ?, status = CASE WHEN status = 'saved' THEN 'saved' ELSE 'used' END WHERE id = ?`,
    usedAt,
    ideaId,
  );
}

/** The idea can be offered again once no post uses it. Called inside the transaction that deletes the post. */
export function releaseIdea(ideaId: number) {
  getDb().runSync(
    `UPDATE ideas SET used_at = NULL, status = CASE WHEN status = 'used' THEN 'queued' ELSE status END
     WHERE id = ? AND NOT EXISTS (SELECT 1 FROM posts WHERE idea_id = ?)`,
    ideaId,
    ideaId,
  );
}
