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
