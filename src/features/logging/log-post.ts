import { insertPost, type PostInput } from '@/data/posts-repo';
import { getSetting } from '@/data/settings-repo';
import { tick } from '@/services/haptics';

/** The one path that logs a post: the Home button, past posts, Retry and "Posted?". */
export function logPost(input: PostInput): number {
  const id = insertPost(input);
  if (getSetting('haptics') !== '0') tick();
  return id;
}

export function saveFailure(error: unknown): string {
  const full = error instanceof Error && /disk is full|SQLITE_FULL/i.test(error.message);
  return full ? 'Phone storage is full. Free some space, then retry.' : 'Try again.';
}
