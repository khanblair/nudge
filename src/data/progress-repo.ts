import { parseISO } from 'date-fns';

import type { PlatformChoice } from '@/domain/setup';
import { previousWeek, toLocalDate, weekStartOf, type LocalDate } from '@/domain/week';

import { getDb } from './db';
import { getSetting, setSetting } from './settings-repo';

export function getPlatforms(): PlatformChoice[] {
  return getDb()
    .getAllSync<{ id: PlatformChoice['id']; enabled: number; target: number }>(
      'SELECT id, enabled, target FROM platforms ORDER BY sort_order',
    )
    .map((row) => ({ ...row, enabled: row.enabled === 1 }));
}

export function getNiches(): string[] {
  return getDb()
    .getAllSync<{ name: string }>('SELECT name FROM niches ORDER BY id')
    .map((row) => row.name);
}

/** The first day the app was used. Earlier days are never shown as missed. */
export function installedOn(now: Date): LocalDate {
  const saved = getSetting('installed_on');
  if (saved) return saved;
  setSetting('installed_on', toLocalDate(now));
  return toLocalDate(now);
}

function insertTargets(weekStart: LocalDate) {
  for (const platform of getPlatforms()) {
    if (!platform.enabled) continue;
    getDb().runSync(
      'INSERT OR IGNORE INTO week_targets (week_start, platform_id, target) VALUES (?, ?, ?)',
      weekStart,
      platform.id,
      platform.target,
    );
  }
}

const hasTargets = (weekStart: LocalDate) =>
  !!getDb().getFirstSync('SELECT 1 FROM week_targets WHERE week_start = ?', weekStart);

/** A past week keeps the targets it was saved with; only a missing week is filled. */
export function fillWeek(weekStart: LocalDate) {
  if (!hasTargets(weekStart)) insertTargets(weekStart);
}

function targetsChanged(weekStart: LocalDate): boolean {
  const saved = new Map(getWeekTargets(weekStart).map((row) => [row.platformId, row.target]));
  const enabled = getPlatforms().filter((p) => p.enabled);
  return saved.size !== enabled.length || enabled.some((p) => saved.get(p.id) !== p.target);
}

/** Saves this week's targets as they are now, and fills the weeks the app was not opened. */
export function syncWeekTargets(now: Date) {
  const db = getDb();
  const current = weekStartOf(now);
  const first = weekStartOf(parseISO(installedOn(now)));
  db.withTransactionSync(() => {
    if (targetsChanged(current)) {
      db.runSync('DELETE FROM week_targets WHERE week_start = ?', current);
      insertTargets(current);
    }
    for (let week = previousWeek(current); week >= first; week = previousWeek(week)) fillWeek(week);
  });
}

export type WeekTarget = { platformId: PlatformChoice['id']; target: number };

export function getWeekTargets(weekStart: LocalDate): WeekTarget[] {
  return getDb().getAllSync<WeekTarget>(
    'SELECT platform_id AS platformId, target FROM week_targets WHERE week_start = ?',
    weekStart,
  );
}
