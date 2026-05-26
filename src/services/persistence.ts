import { Context, Layer } from "effect";
import Database from "better-sqlite3";

export class Persistence extends Context.Tag("Persistence")<
  Persistence,
  {
    run: (sql: string, params?: unknown[]) => void;
    all: <T>(sql: string, params?: unknown[]) => T[];
  }
>() {}

export const PersistenceLayer = Layer.sync(Persistence, () => {
  const db = new Database(":memory:");
  db.exec(
    `CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, payload TEXT NOT NULL)`,
  );
  return {
    run: (sql: string, params: unknown[] = []) =>
      db.prepare(sql).run(...params),
    all: <T>(sql: string, params: unknown[] = []) =>
      db.prepare(sql).all(...params) as T[],
  };
});
