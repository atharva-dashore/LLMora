import { saveReport, workloadSchema } from "@/reports/store";
import { readStorage } from "@/server/database";
import { countTry, visitorKey } from "@/server/rateLimit";
import { clientIp, logFailure, readJson, reply } from "@/server/request";

const REPORTS_PER_HOUR = 10;

export async function POST(request: Request) {
  const storage = readStorage();
  if (storage === null) return reply({ ok: false, reason: "off" }, 503);
  const body = (await readJson(request)) as { workload?: unknown } | null;
  const workload = workloadSchema.safeParse(body?.workload);
  if (!workload.success) return reply({ ok: false, reason: "invalid" }, 400);

  const { query, secret } = storage;
  try {
    if (!(await countTry(query, visitorKey("report", clientIp(request), secret), REPORTS_PER_HOUR))) {
      return reply({ ok: false, reason: "too-many" }, 429);
    }
    const id = await saveReport(query, workload.data, new Date().toISOString().slice(0, 10));
    return reply({ ok: true, id });
  } catch (error) {
    logFailure("Saving a report", error);
    return reply({ ok: false, reason: "failed" }, 502);
  }
}
