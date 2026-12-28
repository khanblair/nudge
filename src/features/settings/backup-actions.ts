import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { getBackupState, readBackup, replaceWithBackup, saveBackupState, type BackupState } from '@/data/backup-repo';
import { dataChanged, onDataChanged } from '@/data/changes';
import { isSetupDone } from '@/data/setup-repo';
import { backupFileName, fingerprint, MAX_BACKUP_BYTES, parseBackup, type Backup, type ParsedBackup } from '@/domain/backup';
import { createTextFile, pickFolder, pickTextFile, removeFile } from '@/services/files';
import { reloadAppearance } from '@/theme/appearance-store';

// Its own store: telling the whole app would start another backup.
let version = 0;
const listeners = new Set<() => void>();

function update(patch: Partial<BackupState>) {
  saveBackupState(patch);
  version += 1;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useBackupState(): BackupState {
  const seen = useSyncExternalStore(subscribe, () => version);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => getBackupState(), [seen]);
}

// Writing and importing take turns, so neither sees the other half done.
let queue: Promise<unknown> = Promise.resolve();

function inTurn<T>(job: () => Promise<T>): Promise<T> {
  const next = queue.then(job, job);
  queue = next.catch(() => undefined);
  return next;
}

async function writeAutomatic() {
  const state = getBackupState();
  if (!state.auto || !state.folder || !isSetupDone()) return;
  const now = new Date();
  const backup = readBackup(now);
  const mark = fingerprint(backup);
  if (mark === state.mark && !state.failed) return;
  try {
    const file = await createTextFile(state.folder, backupFileName('auto', now), JSON.stringify(backup));
    update({ file, mark, last: now.toISOString(), failed: false });
    if (state.file) removeFile(state.file);
  } catch (error) {
    console.warn('Backup not written', error);
    update({ failed: true });
  }
}

export const backUpNow = () => inTurn(writeAutomatic).catch((error) => console.warn('Backup failed', error));

/** A new folder starts clean: nothing already in it is removed. */
function adoptFolder(folder: string) {
  update({ folder, file: null, mark: null, failed: false });
}

export async function chooseFolder(): Promise<boolean> {
  const folder = await pickFolder();
  if (!folder) return false;
  adoptFolder(folder);
  await backUpNow();
  return true;
}

export async function setAutomatic(on: boolean) {
  if (on && !getBackupState().folder) {
    const folder = await pickFolder();
    if (!folder) return;
    adoptFolder(folder);
  }
  update({ auto: on });
  if (on) await backUpNow();
}

/** Writes a dated copy that is never removed. False when no folder was picked. */
export async function exportNow(): Promise<boolean> {
  const folder = getBackupState().folder ?? (await pickFolder());
  if (!folder) return false;
  const now = new Date();
  try {
    await inTurn(() => createTextFile(folder, backupFileName('export', now), JSON.stringify(readBackup(now))));
  } catch (error) {
    update({ failed: true });
    throw error;
  }
  update({ last: now.toISOString(), failed: false });
  return true;
}

export async function pickBackup(): Promise<ParsedBackup | null> {
  const picked = await pickTextFile(MAX_BACKUP_BYTES);
  if (!picked) return null;
  return 'tooLarge' in picked ? { ok: false, problem: 'too-large' } : parseBackup(picked.text);
}

export async function importBackup(backup: Backup) {
  await inTurn(async () => {
    replaceWithBackup(backup);
    // The file written before the import is kept, in case the wrong one was picked.
    update({ file: null, mark: null });
  });
  await reloadAppearance();
  dataChanged();
}

const QUIET_MS = 3000;

/** Keeps the automatic file current: shortly after a change, on open and on leaving. */
export function useAutoBackup() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const now = () => {
      clearTimeout(timer);
      backUpNow();
    };
    const soon = () => {
      clearTimeout(timer);
      timer = setTimeout(now, QUIET_MS);
    };
    soon();
    const stop = onDataChanged(soon);
    const sub = AppState.addEventListener('change', now);
    return () => {
      clearTimeout(timer);
      stop();
      sub.remove();
    };
  }, []);
}
