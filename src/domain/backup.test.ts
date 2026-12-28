import {
  BACKUP_FORMAT,
  backupFileName,
  backupWhen,
  fingerprint,
  folderLabel,
  parseBackup,
  replaceWarning,
  type Backup,
} from './backup';
import { PLATFORMS } from './setup';

const backup: Backup = {
  app: 'nudge',
  format: BACKUP_FORMAT,
  createdAt: '2027-01-03T06:00:00.000Z',
  platforms: PLATFORMS.map((p, i) => ({ id: p.id, enabled: 1, target: 2, sort_order: i })),
  niches: [{ id: 1, name: 'Coding' }],
  settings: [{ key: 'reminder_time', value: '09:00' }],
  posts: [],
  weekTargets: [],
  ideas: [],
  drafts: [],
};

const problemOf = (change: object) => {
  const parsed = parseBackup(JSON.stringify({ ...backup, ...change }));
  return parsed.ok ? null : parsed.problem;
};

describe('parseBackup', () => {
  it('reads what was written', () => {
    expect(parseBackup(JSON.stringify(backup))).toEqual({ ok: true, backup });
  });

  it('names what is wrong with a file', () => {
    expect(parseBackup('not json')).toEqual({ ok: false, problem: 'not-nudge' });
    expect(parseBackup('{"posts": []}')).toEqual({ ok: false, problem: 'not-nudge' });
    expect(problemOf({ format: BACKUP_FORMAT + 1 })).toBe('newer');
    expect(problemOf({ posts: 'none' })).toBe('damaged');
  });

  it('refuses values the app could not use', () => {
    expect(problemOf({ platforms: backup.platforms.slice(1) })).toBe('damaged');
    expect(problemOf({ settings: [{ key: 'reminder_time', value: '9' }] })).toBe('damaged');
    expect(problemOf({ settings: [{ key: 'week_rules', value: '{"startsOn":1}' }] })).toBe('damaged');
    expect(problemOf({ niches: [backup.niches[0], backup.niches[0]] })).toBe('damaged');
  });

  it('ignores settings that must stay with the phone', () => {
    const settings = [
      { key: 'ai_url_deepseek', value: 'https://elsewhere.example' },
      { key: 'ai_key_saved_deepseek', value: '1' },
      { key: 'backup_folder', value: 'content://x' },
      { key: 'haptics', value: '0' },
    ];
    const parsed = parseBackup(JSON.stringify({ ...backup, settings }));
    expect(parsed.ok && parsed.backup.settings).toEqual([{ key: 'haptics', value: '0' }]);
  });
});

describe('backup text', () => {
  const now = new Date(2027, 0, 3, 9, 0);

  it('changes the fingerprint with the content, not the time', () => {
    expect(fingerprint({ ...backup, createdAt: '2027-02-01T00:00:00.000Z' })).toBe(fingerprint(backup));
    expect(fingerprint({ ...backup, niches: [] })).not.toBe(fingerprint(backup));
  });

  it('names files and dates', () => {
    expect(backupFileName('auto', now)).toBe('nudge-backup-auto-2027-01-03-090000.json');
    expect(backupFileName('export', now)).toBe('nudge-backup-2027-01-03-090000.json');
    expect(backupWhen(now.toISOString(), now)).toBe('Today, 09:00');
    expect(backupWhen(new Date(2027, 0, 1).toISOString(), now)).toBe('1 January');
  });

  it('shows the folder path where there is one', () => {
    expect(folderLabel('content://com.android.externalstorage.documents/tree/primary%3ADocuments%2FNudge')).toBe(
      'Documents/Nudge',
    );
    expect(folderLabel('content://com.google.android.apps.docs.storage/tree/abc123')).toBe('Chosen folder');
  });

  it('says what an import replaces and whether a copy is kept', () => {
    const replaced = '16 posts, 1 saved idea and your settings on this phone are replaced by the backup from 3 January.';
    expect(replaceWarning({ posts: 16, saved: 1 }, '3 January', true)).toBe(
      `${replaced} A copy of them is saved to your folder first.`,
    );
    expect(replaceWarning({ posts: 16, saved: 1 }, '3 January', false)).toBe(
      `${replaced} No copy is kept. Export first to keep one.`,
    );
  });
});
