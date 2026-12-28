import { format, isSameDay, isSameYear, parseISO } from 'date-fns';
import { z } from 'zod';

import { APPEARANCE_KEYS } from './appearance';
import { MAX_TARGET, MIN_TARGET, PLATFORMS, type PlatformId } from './setup';

export const BACKUP_FORMAT = 1;
/** Years of daily posting stay far below this. */
export const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

const TIME_KEYS = ['reminder_time', 'followup_time', 'summary_time'];
const FLAG_KEYS = ['reminder_on', 'followup_on', 'summary_on', 'haptics', 'update_check'];

/**
 * Settings that travel with a backup. Everything else belongs to this phone and stays:
 * the AI key and its address, snooze, refill and update state, folder and calendar.
 */
export const BACKUP_KEYS: readonly string[] = [
  'installed_on',
  'streak_rule',
  'week_rules',
  'goals',
  'styles',
  'ai_provider',
  'ai_model_deepseek',
  'ai_model_openrouter',
  'ai_batch',
  ...TIME_KEYS,
  ...FLAG_KEYS,
  ...Object.values(APPEARANCE_KEYS),
];

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const stamp = z
  .string()
  .max(40)
  .refine((value) => !Number.isNaN(Date.parse(value)));
const rowId = z.number().int().positive();
const text = (max: number) => z.string().max(max);
const platform = z.enum(PLATFORMS.map((p) => p.id) as [PlatformId, ...PlatformId[]]);
const weekday = z.number().int().min(0).max(6);
const weekRules = z.array(
  z.object({ startsOn: weekday, from: date, joins: date }),
);

const isWeekRules = (value: string) => {
  try {
    return weekRules.safeParse(JSON.parse(value)).success;
  } catch {
    return false;
  }
};

/** A value the app reads without its own fallback is checked here. */
function validSetting({ key, value }: { key: string; value: string }): boolean {
  if (TIME_KEYS.includes(key)) return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  if (FLAG_KEYS.includes(key)) return value === '0' || value === '1';
  if (key === 'installed_on') return date.safeParse(value).success;
  if (key === 'week_rules') return isWeekRules(value);
  return true;
}

const unique = <T>(key: (row: T) => unknown) => [
  (rows: T[]) => new Set(rows.map(key)).size === rows.length,
  'repeated row',
] as const;

const platforms = z
  .array(
    z.object({
      id: platform,
      enabled: z.number().int().min(0).max(1),
      target: z.number().int().min(MIN_TARGET).max(MAX_TARGET),
      sort_order: z.number().int(),
    }),
  )
  .length(PLATFORMS.length)
  .refine(...unique<{ id: string }>((row) => row.id));

const posts = z
  .array(
    z.object({
      id: rowId,
      platform_id: platform,
      posted_at: stamp,
      local_date: date,
      link: text(5000).nullable(),
      note: text(70_000).nullable(),
      idea_id: rowId.nullable(),
      created_at: stamp,
    }),
  )
  .refine(...unique<{ id: number }>((row) => row.id));

const ideas = z
  .array(
    z.object({
      id: rowId,
      platform_id: platform.nullable(),
      source: z.enum(['pack', 'ai', 'own', 'shared']),
      status: z.enum(['queued', 'saved', 'used']),
      hook: text(70_000),
      format: text(100),
      caption: text(70_000),
      hashtags: text(5000),
      effort: z.enum(['quick', 'long']),
      template_id: text(200).nullable(),
      niche: text(500).nullable(),
      created_at: stamp,
      used_at: stamp.nullable(),
    }),
  )
  .refine(...unique<{ id: number }>((row) => row.id));

const backupSchema = z.object({
  app: z.literal('nudge'),
  format: z.literal(BACKUP_FORMAT),
  createdAt: stamp,
  platforms,
  niches: z
    .array(z.object({ id: rowId, name: text(500) }))
    .refine(...unique<{ id: number }>((row) => row.id)),
  settings: z
    .array(z.object({ key: text(100), value: text(20_000) }))
    // A key that does not travel is ignored, so a file cannot set one.
    .transform((rows) => rows.filter((row) => BACKUP_KEYS.includes(row.key)))
    .refine((rows) => rows.every(validSetting), 'bad setting')
    .refine(...unique<{ key: string }>((row) => row.key)),
  posts,
  weekTargets: z
    .array(z.object({ week_start: date, platform_id: platform, target: z.number().int().min(0).max(MAX_TARGET) }))
    .refine(...unique<{ week_start: string; platform_id: string }>((row) => `${row.week_start} ${row.platform_id}`)),
  ideas,
  drafts: z
    .array(z.object({ key: text(100), text: text(200_000), updated_at: stamp }))
    .refine(...unique<{ key: string }>((row) => row.key)),
});

export type Backup = z.infer<typeof backupSchema>;

export type BackupProblem = 'not-nudge' | 'newer' | 'damaged' | 'too-large';

export const PROBLEM_TEXT: Record<BackupProblem, string> = {
  'not-nudge': 'This is not a Nudge backup.',
  newer: 'This backup is from a newer Nudge. Update the app first.',
  damaged: 'This backup is damaged.',
  'too-large': 'This file is too large to be a Nudge backup.',
};

export type ParsedBackup = { ok: true; backup: Backup } | { ok: false; problem: BackupProblem };

const header = z.object({ app: z.literal('nudge'), format: z.number().int().positive() });

export function parseBackup(file: string): ParsedBackup {
  if (file.length > MAX_BACKUP_BYTES) return { ok: false, problem: 'too-large' };
  let raw: unknown;
  try {
    raw = JSON.parse(file);
  } catch {
    return { ok: false, problem: 'not-nudge' };
  }
  const head = header.safeParse(raw);
  if (!head.success) return { ok: false, problem: 'not-nudge' };
  if (head.data.format > BACKUP_FORMAT) return { ok: false, problem: 'newer' };
  const parsed = backupSchema.safeParse(raw);
  return parsed.success ? { ok: true, backup: parsed.data } : { ok: false, problem: 'damaged' };
}

/** Changes only when the content does, so an unchanged phone writes no new file. */
export function fingerprint(backup: Backup): string {
  const content = JSON.stringify({ ...backup, createdAt: '' });
  let hash = 0x811c9dc5;
  for (let i = 0; i < content.length; i++) {
    hash = Math.imul(hash ^ content.charCodeAt(i), 0x01000193);
  }
  return `${content.length}.${(hash >>> 0).toString(36)}`;
}

export type BackupKind = 'auto' | 'export' | 'before-import';

export const backupFileName = (kind: BackupKind, now: Date): string =>
  `nudge-backup-${kind === 'export' ? '' : `${kind}-`}${format(now, 'yyyy-MM-dd-HHmmss')}.json`;

/** `Today, 09:00`, `3 January` or `3 January 2026`. */
export function backupWhen(iso: string, now: Date): string {
  const when = parseISO(iso);
  if (isSameDay(when, now)) return `Today, ${format(when, 'HH:mm')}`;
  return format(when, isSameYear(when, now) ? 'd MMMM' : 'd MMMM yyyy');
}

/** `Documents/Nudge` for a folder on the phone; other providers give no readable path. */
export function folderLabel(uri: string): string {
  if (!uri.startsWith('content://com.android.externalstorage.')) return 'Chosen folder';
  const last = decodeURIComponent(uri.replace(/\/+$/, '').split('/').pop() ?? '');
  return last.slice(last.indexOf(':') + 1) || 'Top folder';
}

const count = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

/** `keepsCopy` when there is a folder to put the phone's current data in first. */
export const replaceWarning = (phone: { posts: number; saved: number }, from: string, keepsCopy: boolean): string =>
  `${count(phone.posts, 'post')}, ${count(phone.saved, 'saved idea')} and your settings on this phone ` +
  `are replaced by the backup from ${from}. ` +
  (keepsCopy ? 'A copy of them is saved to your folder first.' : 'No copy is kept. Export first to keep one.');
