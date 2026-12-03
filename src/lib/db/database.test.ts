import type { SQLiteDatabase } from "expo-sqlite";

import { LATEST_VERSION, migrateDbIfNeeded } from "./database";

function fakeDb(userVersion: number) {
  const executed: string[] = [];
  const db = {
    execAsync: jest.fn(async (sql: string) => {
      executed.push(sql.trim());
    }),
    getFirstAsync: jest.fn(async () => ({ user_version: userVersion })),
    withTransactionAsync: jest.fn(async (task: () => Promise<void>) => task()),
  };
  return { db: db as unknown as SQLiteDatabase, executed };
}

describe("migrateDbIfNeeded", () => {
  it("creates the schema on a fresh database and records the version", async () => {
    const { db, executed } = fakeDb(0);
    await migrateDbIfNeeded(db);

    expect(executed[0]).toBe("PRAGMA journal_mode = WAL;");
    expect(executed.some((sql) => sql.includes("CREATE TABLE outbox"))).toBe(true);
    expect(executed).toContain(`PRAGMA user_version = ${LATEST_VERSION};`);
  });

  it("does nothing beyond WAL when already up to date", async () => {
    const { db, executed } = fakeDb(LATEST_VERSION);
    await migrateDbIfNeeded(db);

    expect(executed).toEqual(["PRAGMA journal_mode = WAL;"]);
  });
});
