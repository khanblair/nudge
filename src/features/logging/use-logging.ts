import { Check, type LucideIcon } from 'lucide-react-native';
import { useCallback, useState } from 'react';

import { deletePost, getPost, restorePost, type Post, type PostInput } from '@/data/posts-repo';
import type { PlatformId } from '@/domain/setup';
import type { ToastAction } from '@/components/ui/toast';

import { logPost, saveFailure } from './log-post';

export type ToastState = { message: string; icon: LucideIcon; actions?: ToastAction[] };

export type SheetTarget = { mode: 'edit'; post: Post } | { mode: 'add'; platformId: PlatformId; date: Date };

type Failure = { input: PostInput; reason: string };

/** Logging state for one screen: the toast, failed saves and the open sheet. */
export function useLogging() {
  const [toast, setToast] = useState<ToastState | null>(null);
  // Every failed save is kept until that same post is saved.
  const [failures, setFailures] = useState<Failure[]>([]);
  const failed = failures[0] ?? null;
  const [sheet, setSheet] = useState<SheetTarget | null>(null);
  const clearToast = useCallback(() => setToast(null), []);

  const openPost = (id: number) => {
    const post = getPost(id);
    setToast(null);
    if (post) setSheet({ mode: 'edit', post });
  };

  /** A retry keeps the time of the first tap. */
  const save = (input: PostInput): boolean => {
    try {
      const id = logPost(input);
      setFailures((list) => list.filter((failure) => failure.input !== input));
      setToast({
        message: 'Logged',
        icon: Check,
        actions: [
          { label: 'Undo', onPress: () => (deletePost(id), setToast(null)) },
          { label: 'Add link or note', onPress: () => openPost(id) },
        ],
      });
      return true;
    } catch (error) {
      setToast(null);
      const reason = saveFailure(error);
      setFailures((list) => [...list.filter((failure) => failure.input !== input), { input, reason }]);
      return false;
    }
  };

  const remove = (post: Post) => {
    deletePost(post.id);
    setSheet(null);
    setToast({
      message: 'Post deleted',
      icon: Check,
      actions: [{ label: 'Undo', onPress: () => (restorePost(post), setToast(null)) }],
    });
  };

  return {
    toast,
    setToast,
    clearToast,
    failed,
    sheet,
    setSheet,
    log: (platformId: PlatformId, ideaId?: number, postedAt = new Date()) => save({ platformId, ideaId, postedAt }),
    retry: () => failed && save(failed.input),
    remove,
  };
}
