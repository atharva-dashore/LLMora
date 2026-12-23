import { createHmac } from "node:crypto";
import { isIPv6 } from "node:net";

/** Runs one SQL statement. Neon in production, a local Postgres in tests. */
export type Query = (sql: string, params: unknown[]) => Promise<Record<string, unknown>[]>;

export const DAILY_CAP_USD = 3;
export const TRIES_PER_HOUR = 5;

/**
 * Both limits live in Postgres because the app runs as many separate server instances.
 * Each check is one statement, so requests arriving together can't slip past it.
 */

/** Sets aside the worst-case cost before a call. False means today's cap would be passed. */
export async function reserveSpend(query: Query, usd: number, capUsd = DAILY_CAP_USD): Promise<boolean> {
  if (!(usd > 0 && usd <= capUsd)) return false;
  const rows = await query(
    `insert into llm_spend (day, reserved_usd)
     values ((now() at time zone 'utc')::date, $1::numeric)
     on conflict (day) do update
       set reserved_usd = llm_spend.reserved_usd + excluded.reserved_usd
       where llm_spend.reserved_usd + excluded.reserved_usd <= $2::numeric
     returning reserved_usd`,
    [usd, capUsd],
  );
  return rows.length === 1;
}

/** Counts this try and deletes rows older than 24 hours. False means the visitor is over the limit. */
export async function countTry(query: Query, key: string, limit = TRIES_PER_HOUR): Promise<boolean> {
  const rows = await query(
    `with expired as (
       delete from rate_limits where window_start < now() - interval '24 hours'
     )
     insert into rate_limits (key, window_start)
     values ($1, date_trunc('hour', now()))
     on conflict (key, window_start) do update set hits = rate_limits.hits + 1
     returning hits`,
    [key],
  );
  return Number(rows[0]?.hits) <= limit;
}

/** One home or office usually owns a whole IPv6 /64, so its addresses count as one visitor. */
function networkOf(ip: string): string {
  if (!isIPv6(ip)) return ip;
  if (ip.includes(".")) return ip.slice(ip.lastIndexOf(":") + 1);
  const [head = "", tail] = ip.split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const zeros = tail === undefined ? [] : Array<string>(8 - start.length - end.length).fill("0");
  return [...start, ...zeros, ...end].slice(0, 4).map((part) => parseInt(part, 16)).join(":");
}

/** A salted hash that changes daily, so stored rows can't be turned back into an address or linked. */
export function visitorKey(ip: string, secret: string, now = new Date()): string {
  const day = now.toISOString().slice(0, 10);
  return createHmac("sha256", secret).update(`intake|${day}|${networkOf(ip)}`).digest("hex");
}
