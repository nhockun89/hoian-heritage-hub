import postgres, { type Sql } from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";

export interface DbClient {
  readonly client: Sql;
  readonly db: PostgresJsDatabase<Record<string, never>>;
}

export function createDb(url: string): DbClient {
  const client = postgres(url, {
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    onnotice: () => {},
  });
  return { client, db: drizzle(client) };
}