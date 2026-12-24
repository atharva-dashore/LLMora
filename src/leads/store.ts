import { createHmac, timingSafeEqual } from "node:crypto";
import type { Query } from "@/server/database";
import type { Lead } from "./lead";

/**
 * Saves a lead and deletes those older than 12 months. Returns null if this email already made the
 * same request for this report. The app's database account can't read emails back.
 */
export async function saveLead(query: Query, lead: Lead): Promise<string | null> {
  const rows = await query(
    `with expired as (
       delete from leads where created_at < now() - interval '12 months'
     )
     insert into leads (report_id, kind, email, company, role, spend_band, contact_ok_at)
     values ($1, $2, $3, $4, $5, $6, case when $7::boolean then now() end)
     on conflict do nothing
     returning id`,
    [lead.reportId, lead.kind, lead.email, lead.company, lead.role, lead.spendBand, lead.contactOk],
  );
  return rows[0] ? String(rows[0].id) : null;
}

export async function deleteLead(query: Query, id: string): Promise<void> {
  await query("delete from leads where id = $1::bigint", [id]);
}

const sign = (id: string, secret: string) =>
  createHmac("sha256", secret).update(`forget|${id}`).digest("base64url");

/** The secret part of a delete link. Only the person who got the email has it. */
export const forgetToken = (id: string, secret: string) => `${id}.${sign(id, secret)}`;

/** Returns the lead's id, or null if the token was not made by us. */
export function readForgetToken(token: unknown, secret: string): string | null {
  if (typeof token !== "string") return null;
  const match = /^(\d{1,18})\.([\w-]{43})$/.exec(token);
  if (!match) return null;
  const [, id, signature] = match as unknown as [string, string, string];
  return timingSafeEqual(Buffer.from(signature), Buffer.from(sign(id, secret))) ? id : null;
}
