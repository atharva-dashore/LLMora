import { createServices } from "@/intake/server";
import { runIntake, type IntakeFailure } from "@/intake/service";
import { clientIp, readJson, reply } from "@/server/request";

export const maxDuration = 30;

const STATUS: Record<IntakeFailure, number> = {
  off: 503,
  invalid: 400,
  "too-many": 429,
  cap: 503,
  failed: 502,
  "nothing-found": 422,
};

export async function POST(request: Request) {
  const body = (await readJson(request)) as { description?: unknown } | null;
  const result = await runIntake(body?.description, createServices(clientIp(request)));
  return reply(result, result.ok ? 200 : STATUS[result.reason]);
}
