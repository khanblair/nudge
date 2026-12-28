import { parseBackup } from '@/domain/backup';

import { phoneCounts, readBackup, replaceWithBackup } from './backup-repo';
import { getDb } from './db';
import { saveDraft } from './drafts-repo';
import { createIdea } from './ideas-repo';
import { syncWeekTargets } from './progress-repo';
import { getSetting, setSetting } from './settings-repo';
import { saveSetup } from './setup-repo';
import { setWeekStart } from './week-repo';

// The app's SQL against a real database, in memory.
jest.mock('expo-sqlite', () => ({
  openDatabaseSync: () => {
    // A mock factory cannot use import.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(':memory:');
    return {
      execSync: (sql: string) => db.exec(sql),
      runSync: (sql: string, ...values: unknown[]) => db.prepare(sql).run(...values),
      getAllSync: (sql: string, ...values: unknown[]) => db.prepare(sql).all(...values),
      getFirstSync: (sql: string, ...values: unknown[]) => db.prepare(sql).get(...values) ?? null,
      withTransactionSync: (job: () => void) => {
        db.exec('BEGIN');
        try {
          job();
          db.exec('COMMIT');
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
      },
    };
  },
}));

const addPost = (note: string) =>
  getDb().runSync(
    `INSERT INTO posts (platform_id, posted_at, local_date, note, created_at)
     VALUES ('x', '2027-01-03T06:00:00.000Z', '2027-01-03', ?, '2027-01-03T06:00:00.000Z')`,
    note,
  );
const notes = () => getDb().getAllSync<{ note: string }>('SELECT note FROM posts').map((row) => row.note);

beforeAll(() => {
  saveSetup({
    platforms: ['linkedin', 'youtube', 'x', 'instagram', 'tiktok', 'facebook'].map((id) => ({
      id: id as 'x',
      enabled: true,
      target: 2,
    })),
    niches: ['Coding'],
    times: { daily: '09:00', followUp: '19:00', summary: '20:00' },
  });
});

describe('backup and import', () => {
  it('reads back every kind of data the app writes', () => {
    syncWeekTargets(new Date(2027, 0, 7));
    setWeekStart(6, new Date(2027, 0, 7));
    createIdea('own', { platformId: null, hook: 'A thought', caption: 'x'.repeat(8000), hashtags: '' });
    saveDraft('idea:new', 'half typed');
    const written = readBackup(new Date(2027, 0, 7));
    expect(written.weekTargets.length).toBeGreaterThan(0);
    const parsed = parseBackup(JSON.stringify(written));
    if (!parsed.ok) throw new Error(parsed.problem);
    replaceWithBackup(parsed.backup);
    expect(readBackup(new Date(2027, 0, 7))).toEqual(written);
  });

  it('puts back what was exported and leaves the phone settings alone', () => {
    addPost('kept');
    setSetting('ai_key_saved_deepseek', '1');
    setSetting('backup_folder', 'content://folder');
    const file = JSON.stringify(readBackup());
    expect(file).not.toContain('ai_key_saved');
    expect(file).not.toContain('content://folder');

    addPost('added later');
    setSetting('reminder_time', '07:00');
    const parsed = parseBackup(file);
    if (!parsed.ok) throw new Error(parsed.problem);
    replaceWithBackup(parsed.backup);

    expect(notes()).toEqual(['kept']);
    expect(phoneCounts()).toEqual({ posts: 1, saved: 1 });
    expect(getSetting('reminder_time')).toBe('09:00');
    expect(getSetting('ai_key_saved_deepseek')).toBe('1');
    expect(getSetting('backup_folder')).toBe('content://folder');
    expect(getSetting('setup_done')).toBe('1');
  });

  it('changes nothing when a row cannot be written', () => {
    const backup = readBackup();
    const broken = { ...backup, niches: [backup.niches[0], backup.niches[0]] };
    addPost('newer');
    expect(() => replaceWithBackup(broken)).toThrow();
    expect(notes()).toEqual(['kept', 'newer']);
  });
});
