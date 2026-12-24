import type { LeadFailure } from "@/leads/lead";
import { createLeadServices } from "@/leads/server";
import { runLead } from "@/leads/service";
import { clientIp, readJson, reply } from "@/server/request";

const STATUS: Record<LeadFailure, number> = { off: 503, invalid: 400, "too-many": 429, failed: 502 };

export async function POST(request: Request) {
  const result = await runLead(await readJson(request), createLeadServices(clientIp(request)));
  return reply(result, result.ok ? 200 : STATUS[result.reason]);
}
