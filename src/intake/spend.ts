import type { Query } from "@/server/database";

export const DAILY_CAP_USD = 3;

/** Sets aside the worst-case cost before a call, in one statement. False means today's cap would be passed. */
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
