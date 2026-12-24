const MAX_BODY_CHARACTERS = 20_000;

/** Returns null for anything that is not a JSON body of reasonable size. */
export async function readJson(request: Request): Promise<unknown> {
  // Requiring JSON stops other websites from posting here through a visitor's browser.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  const body = await request.text();
  if (body.length > MAX_BODY_CHARACTERS) return null;
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

/** Vercel sets this header itself, so visitors can't fake it. Without it, everyone shares one limit. */
export const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

export const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Only our own messages are logged in full. Database and parser errors can quote personal data. */
export function logFailure(what: string, error: unknown): void {
  const own = error instanceof Error && error.name === "Error";
  console.error(`${what} failed:`, own ? error.message : error instanceof Error ? error.name : "unknown error");
}
