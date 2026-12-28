import type { AiIdea } from '@/domain/ai';
import { ideaKey, type Effort, type Idea } from '@/domain/ideas';
import type { PlatformId } from '@/domain/setup';

import { dataChanged } from './changes';
import { getDb } from './db';
import { getSetting, setSetting } from './settings-repo';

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
export function setPending(ideaId: number, platformId: PlatformId) {
  getDb().runSync(
    'INSERT OR REPLACE INTO pending_post (id, idea_id, platform_id, opened_at) VALUES (1, ?, ?, ?)',
    ideaId,
    platformId,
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

export type IdeaSource = 'pack' | 'ai' | 'own' | 'shared';

export type StoredIdea = {
  id: number;
  /** Empty for an idea that fits any platform. */
  platformId: PlatformId | null;
  source: IdeaSource;
  status: 'queued' | 'saved' | 'used';
  hook: string;
  format: string;
  caption: string;
  hashtags: string;
  effort: Effort;
  templateId: string | null;
  niche: string | null;
  createdAt: string;
  usedAt: string | null;
};

export type IdeaText = Pick<StoredIdea, 'platformId' | 'hook' | 'caption' | 'hashtags'>;

/** Newest first. */
export function listIdeas(): StoredIdea[] {
  return getDb().getAllSync<StoredIdea>(
    `SELECT id, platform_id AS platformId, source, status, hook, format, caption, hashtags, effort,
       template_id AS templateId, niche, created_at AS createdAt, used_at AS usedAt
     FROM ideas ORDER BY created_at DESC, id`,
  );
}

export const getIdea = (id: number): StoredIdea | null => listIdeas().find((idea) => idea.id === id) ?? null;

/** The row of a pack idea, added the first time it is needed. */
export const ensurePackRow = (idea: Idea): number => findRow(idea)?.id ?? insertRow(idea, 'queued');

/** Your own words or something shared in: saved from the start. */
export function createIdea(source: 'own' | 'shared', text: IdeaText): number {
  const id = getDb().runSync(
    `INSERT INTO ideas (platform_id, source, status, hook, format, caption, hashtags, effort, created_at)
     VALUES (?, ?, 'saved', ?, 'text post', ?, ?, 'quick', ?)`,
    text.platformId,
    source,
    text.hook,
    text.caption,
    text.hashtags,
    new Date().toISOString(),
  ).lastInsertRowId;
  dataChanged();
  return id;
}

export function updateIdea(id: number, text: IdeaText) {
  getDb().runSync(
    `UPDATE ideas SET platform_id = ?, hook = ?, caption = ?, hashtags = ?, status = 'saved' WHERE id = ?`,
    text.platformId,
    text.hook,
    text.caption,
    text.hashtags,
    id,
  );
  dataChanged();
}

export function setSaved(id: number, saved: boolean) {
  getDb().runSync('UPDATE ideas SET status = ? WHERE id = ?', saved ? 'saved' : 'queued', id);
  dataChanged();
}

/** An idea a post was made from stays in history; any other row goes. */
export function removeIdea(id: number) {
  if (getDb().getFirstSync('SELECT 1 FROM posts WHERE idea_id = ?', id)) {
    getDb().runSync(`UPDATE ideas SET status = 'used' WHERE id = ?`, id);
  } else {
    getDb().runSync('DELETE FROM ideas WHERE id = ?', id);
  }
  dataChanged();
}

/** Puts a removed idea back as it was, for Undo. */
export function restoreIdea(idea: StoredIdea) {
  getDb().runSync(
    `INSERT OR REPLACE INTO ideas (id, platform_id, source, status, hook, format, caption, hashtags, effort,
       template_id, niche, created_at, used_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    idea.id,
    idea.platformId,
    idea.source,
    idea.status,
    idea.hook,
    idea.format,
    idea.caption,
    idea.hashtags,
    idea.effort,
    idea.templateId,
    idea.niche,
    idea.createdAt,
    idea.usedAt,
  );
  dataChanged();
}

export function addAiIdeas(platformId: PlatformId, ideas: AiIdea[]) {
  const now = new Date().toISOString();
  getDb().withTransactionSync(() => {
    for (const idea of ideas) {
      getDb().runSync(
        `INSERT INTO ideas (platform_id, source, status, hook, format, caption, hashtags, effort, created_at)
         VALUES (?, 'ai', 'queued', ?, ?, ?, ?, ?, ?)`,
        platformId,
        idea.hook,
        idea.format,
        idea.caption,
        idea.hashtags,
        idea.effort,
        now,
      );
    }
  });
  dataChanged();
}

export function unusedAiCount(platformId: PlatformId): number {
  const row = getDb().getFirstSync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM ideas WHERE source = 'ai' AND status = 'queued' AND used_at IS NULL AND platform_id = ?`,
    platformId,
  );
  return row?.count ?? 0;
}

/** "Another" on the Home card: moves to the next suggestion. */
export function showAnother() {
  const turn = Number(getSetting('idea_offset') ?? 0) + 1;
  setSetting('idea_offset', String(turn));
  dataChanged();
}

/** A generated idea that was shown but not stored gets its row when it is first kept or used. */
export function createAiRow(platformId: PlatformId, idea: AiIdea): number {
  const id = getDb().runSync(
    `INSERT INTO ideas (platform_id, source, status, hook, format, caption, hashtags, effort, created_at)
     VALUES (?, 'ai', 'queued', ?, ?, ?, ?, ?, ?)`,
    platformId,
    idea.hook,
    idea.format,
    idea.caption,
    idea.hashtags,
    idea.effort,
    new Date().toISOString(),
  ).lastInsertRowId;
  dataChanged();
  return id;
}

/** A card from "One idea" gets a row when it is used, so "Posted?" can name it. */
export const createAiCard = (platformId: PlatformId, format: string, hook: string, caption: string): number =>
  createAiRow(platformId, { format, hook, caption, hashtags: '', effort: 'quick' });
