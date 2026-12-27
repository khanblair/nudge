import type { PlatformId } from '@/domain/setup';
import { toLocalDate, weekStartOf, type LocalDate } from '@/domain/week';

import { dataChanged } from './changes';
import { getDb } from './db';
import { getWeekRules } from './week-repo';
import { answerPending, markUsed, releaseIdea } from './ideas-repo';
import { fillWeek } from './progress-repo';

export type Post = {
  id: number;
  platformId: PlatformId;
  postedAt: string;
  localDate: LocalDate;
  link: string | null;
  note: string | null;
  ideaId: number | null;
  createdAt: string;
};

export type PostInput = {
  platformId: PlatformId;
  postedAt: Date;
  link?: string;
  note?: string;
  ideaId?: number | null;
};

const COLUMNS = `id, platform_id AS platformId, posted_at AS postedAt, local_date AS localDate,
  link, note, idea_id AS ideaId, created_at AS createdAt`;

const clean = (text: string | undefined) => text?.trim() || null;

export function getPost(id: number): Post | null {
  return getDb().getFirstSync<Post>(`SELECT ${COLUMNS} FROM posts WHERE id = ?`, id);
}

/** The post, its week's targets and its idea are saved together or not at all. */
export function insertPost(input: PostInput): number {
  const db = getDb();
  const postedAt = input.postedAt.toISOString();
  let id = 0;
  db.withTransactionSync(() => {
    id = db.runSync(
      `INSERT INTO posts (platform_id, posted_at, local_date, link, note, idea_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      input.platformId,
      postedAt,
      toLocalDate(input.postedAt),
      clean(input.link),
      clean(input.note),
      input.ideaId ?? null,
      new Date().toISOString(),
    ).lastInsertRowId;
    fillWeek(weekStartOf(input.postedAt, getWeekRules()));
    if (input.ideaId) {
      markUsed(input.ideaId, postedAt);
      answerPending(input.ideaId);
    }
  });
  dataChanged();
  return id;
}

export function updatePost(id: number, input: PostInput) {
  const db = getDb();
  db.withTransactionSync(() => {
    db.runSync(
      'UPDATE posts SET platform_id = ?, posted_at = ?, local_date = ?, link = ?, note = ? WHERE id = ?',
      input.platformId,
      input.postedAt.toISOString(),
      toLocalDate(input.postedAt),
      clean(input.link),
      clean(input.note),
      id,
    );
    fillWeek(weekStartOf(input.postedAt, getWeekRules()));
  });
  dataChanged();
}

export function deletePost(id: number) {
  const db = getDb();
  db.withTransactionSync(() => {
    const ideaId = getPost(id)?.ideaId;
    db.runSync('DELETE FROM posts WHERE id = ?', id);
    if (ideaId) releaseIdea(ideaId);
  });
  dataChanged();
}

/** Puts a deleted post back under the same id. */
export function restorePost(post: Post) {
  const db = getDb();
  db.withTransactionSync(() => {
    db.runSync(
      `INSERT INTO posts (id, platform_id, posted_at, local_date, link, note, idea_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      post.id,
      post.platformId,
      post.postedAt,
      post.localDate,
      post.link,
      post.note,
      post.ideaId,
      post.createdAt,
    );
    if (post.ideaId) markUsed(post.ideaId, post.postedAt);
  });
  dataChanged();
}

export type DayCount = { platformId: PlatformId; localDate: LocalDate; count: number };

export function countByDay(from: LocalDate, to: LocalDate): DayCount[] {
  return getDb().getAllSync<DayCount>(
    `SELECT platform_id AS platformId, local_date AS localDate, COUNT(*) AS count
     FROM posts WHERE local_date BETWEEN ? AND ? GROUP BY platform_id, local_date`,
    from,
    to,
  );
}

export function lastPostedByPlatform(): Map<PlatformId, string> {
  const rows = getDb().getAllSync<{ platformId: PlatformId; last: string }>(
    'SELECT platform_id AS platformId, MAX(posted_at) AS last FROM posts GROUP BY platform_id',
  );
  return new Map(rows.map((row) => [row.platformId, row.last]));
}

export function postsOn(date: LocalDate): Post[] {
  return getDb().getAllSync<Post>(`SELECT ${COLUMNS} FROM posts WHERE local_date = ? ORDER BY posted_at`, date);
}

export type HistoryPost = Post & {
  /** The idea the post was made from, if any. */
  hook: string | null;
  caption: string | null;
  hashtags: string | null;
};

/** Every post, newest first. */
export function history(): HistoryPost[] {
  return getDb().getAllSync<HistoryPost>(
    `SELECT p.id, p.platform_id AS platformId, p.posted_at AS postedAt, p.local_date AS localDate, p.link,
       p.note, p.idea_id AS ideaId, p.created_at AS createdAt, i.hook, i.caption, i.hashtags
     FROM posts p LEFT JOIN ideas i ON i.id = p.idea_id ORDER BY p.posted_at DESC`,
  );
}

export const hasPosts = (): boolean => !!getDb().getFirstSync('SELECT 1 FROM posts LIMIT 1');
