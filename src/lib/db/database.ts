/**
 * Local SQLite database: the offline outbox and a snapshot of recent server data.
 * Schema changes are versioned migrations keyed on PRAGMA user_version; never
 * edit a released migration, add a new one.
 */
import type { SQLiteDatabase } from "expo-sqlite";

export const DATABASE_NAME = "pocketwise.db";

const MIGRATIONS: readonly string[] = [
  // v1: outbox of offline writes, replayed in `seq` order; snapshot of cached reads.
  `
  CREATE TABLE outbox (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id TEXT NOT NULL,
    op TEXT NOT NULL CHECK (op IN ('create', 'update', 'delete')),
    payload TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'failed')),
    attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt_at TEXT,
    last_error TEXT
  );
  CREATE INDEX outbox_client_id ON outbox (client_id);

  CREATE TABLE snapshot (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL,
    saved_at TEXT NOT NULL
  );
  `,
];

export const LATEST_VERSION = MIGRATIONS.length;

/** Passed to <SQLiteProvider onInit>. Runs pending migrations in one transaction each. */
export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  await db.execAsync("PRAGMA journal_mode = WAL;");
  const row = await db.getFirstAsync<{ user_version: number }>("PRAGMA user_version;");
  const current = row?.user_version ?? 0;

  for (let version = current; version < LATEST_VERSION; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[version]);
      await db.execAsync(`PRAGMA user_version = ${version + 1};`);
    });
  }
}
