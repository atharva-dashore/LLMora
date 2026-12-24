import { neon } from "@neondatabase/serverless";

/** Runs one SQL statement. Neon in production, a local Postgres in tests. */
export type Query = (sql: string, params: unknown[]) => Promise<Record<string, unknown>[]>;

const TIMEOUT_MS = 5_000;

export interface StorageConfig {
  query: Query;
  /** Signs delete links and hashes addresses. */
  secret: string;
}

/** Null when the database isn't set up. The calculator still works without it. */
export function readStorage(): StorageConfig | null {
  const { DATABASE_URL, RATE_LIMIT_SECRET } = process.env;
  if (!DATABASE_URL || !RATE_LIMIT_SECRET) return null;
  const query: Query = (sql, params) =>
    neon(DATABASE_URL, { fetchOptions: { signal: AbortSignal.timeout(TIMEOUT_MS) } }).query(sql, params);
  return { query, secret: RATE_LIMIT_SECRET };
}
