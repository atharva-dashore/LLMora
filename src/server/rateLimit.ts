import { createHmac } from "node:crypto";
import { isIPv6 } from "node:net";
import type { Query } from "./database";

/**
 * Counts live in Postgres because the app runs as many separate server instances. Counting is one
 * statement, so requests arriving together can't slip past it. It also deletes rows older than 24 hours.
 * False means the limit is passed.
 */
export async function countTry(query: Query, key: string, limit: number, window: "hour" | "day" = "hour"): Promise<boolean> {
  const rows = await query(
    `with expired as (
       delete from rate_limits where window_start < now() - interval '24 hours'
     )
     insert into rate_limits (key, window_start)
     values ($1, date_trunc($2::text, now(), 'UTC'))
     on conflict (key, window_start) do update set hits = rate_limits.hits + 1
     returning hits`,
    [key, window],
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

/** A salted hash that changes daily, so stored rows can't be turned back into a value or linked. */
export function hashedKey(scope: string, value: string, secret: string, now = new Date()): string {
  const day = now.toISOString().slice(0, 10);
  return createHmac("sha256", secret).update(`${scope}|${day}|${value}`).digest("hex");
}

/** Each scope has its own count, so using the AI intake doesn't use up tries for saving a report. */
export const visitorKey = (scope: "intake" | "report" | "lead", ip: string, secret: string, now?: Date) =>
  hashedKey(scope, networkOf(ip), secret, now);
