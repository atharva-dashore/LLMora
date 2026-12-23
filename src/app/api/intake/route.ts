import { createServices } from "@/intake/server";
import { runIntake, type IntakeFailure } from "@/intake/service";

export const maxDuration = 30;

const MAX_BODY_CHARACTERS = 20_000;

const STATUS: Record<IntakeFailure, number> = {
  off: 503,
  invalid: 400,
  "too-many": 429,
  cap: 503,
  failed: 502,
  "nothing-found": 422,
};

async function readDescription(request: Request): Promise<unknown> {
  // Requiring JSON stops other websites from posting here through a visitor's browser.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  const body = await request.text();
  if (body.length > MAX_BODY_CHARACTERS) return null;
  try {
    return (JSON.parse(body) as { description?: unknown } | null)?.description;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  // Vercel sets this header itself, so visitors can't fake it. Without it, everyone shares one limit.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const result = await runIntake(await readDescription(request), createServices(ip));
  return Response.json(result, {
    status: result.ok ? 200 : STATUS[result.reason],
    headers: { "Cache-Control": "no-store" },
  });
}
