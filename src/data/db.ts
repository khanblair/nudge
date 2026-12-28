import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

// Each entry moves the schema up one version. Never edit a shipped entry.
const MIGRATIONS = [
  `CREATE TABLE platforms (
     id TEXT PRIMARY KEY NOT NULL,
     enabled INTEGER NOT NULL,
     target INTEGER NOT NULL,
     sort_order INTEGER NOT NULL
   );
   CREATE TABLE niches (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL);
   CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);`,
  `CREATE TABLE posts (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     platform_id TEXT NOT NULL,
     posted_at TEXT NOT NULL,
     local_date TEXT NOT NULL,
     link TEXT,
     note TEXT,
     idea_id INTEGER,
     created_at TEXT NOT NULL
   );
   CREATE INDEX posts_platform_date ON posts (platform_id, local_date);
   CREATE INDEX posts_date ON posts (local_date);
   CREATE TABLE week_targets (
     week_start TEXT NOT NULL,
     platform_id TEXT NOT NULL,
     target INTEGER NOT NULL,
     PRIMARY KEY (week_start, platform_id)
   );
   CREATE TABLE ideas (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     platform_id TEXT,
     source TEXT NOT NULL,
     status TEXT NOT NULL,
     hook TEXT NOT NULL,
     format TEXT NOT NULL,
     caption TEXT NOT NULL,
     hashtags TEXT NOT NULL,
     effort TEXT NOT NULL,
     template_id TEXT,
     niche TEXT,
     created_at TEXT NOT NULL,
     used_at TEXT
   );
   CREATE INDEX ideas_platform_status ON ideas (platform_id, status);
   CREATE TABLE pending_post (
     id INTEGER PRIMARY KEY CHECK (id = 1),
     idea_id INTEGER NOT NULL,
     platform_id TEXT NOT NULL,
     opened_at TEXT NOT NULL
   );`,
  `CREATE TABLE drafts (key TEXT PRIMARY KEY NOT NULL, text TEXT NOT NULL, updated_at TEXT NOT NULL);`,
  `CREATE TABLE slots (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     platform_id TEXT NOT NULL,
     weekday INTEGER NOT NULL,
     time TEXT NOT NULL,
     event_id TEXT NOT NULL
   );`,
];

let database: SQLiteDatabase | null = null;

export function getDb(): SQLiteDatabase {
  if (database) return database;
  const db = openDatabaseSync('nudge.db');
  const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version;
  for (let next = version ?? 0; next < MIGRATIONS.length; next += 1) {
    db.withTransactionSync(() => {
      db.execSync(MIGRATIONS[next]);
      db.execSync(`PRAGMA user_version = ${next + 1}`);
    });
  }
  database = db;
  return db;
}
