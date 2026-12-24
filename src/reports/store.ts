import { randomBytes } from "node:crypto";
import { z } from "zod";
import { PRICES_CHECKED_ON } from "@/catalog/providers";
import { analyzeWorkload } from "@/engine/analyze";
import type { WorkloadLine, WorkloadReport } from "@/engine/types";
import type { Query } from "@/server/database";
import { MAX_LINES, workloadLineSchema } from "@/workload/schema";

/** Raise this when WorkloadReport changes shape, and convert older reports in loadReport. */
const FORMAT_VERSION = 1;

export interface SavedReport {
  report: WorkloadReport;
  /** YYYY-MM-DD: the date the report was calculated for. */
  asOf: string;
  pricesCheckedOn: string;
}

export const workloadSchema = z.array(workloadLineSchema).min(1).max(MAX_LINES);

/** Anyone with the link can read a report, so names typed by the visitor are removed first. */
const withoutNames = (workload: WorkloadLine[]): WorkloadLine[] =>
  workload.map((line, index) => ({ ...line, id: `line-${index + 1}`, label: "" }));

/** Recalculates the report instead of trusting numbers from the browser, and stores it under a random id. */
export async function saveReport(query: Query, workload: WorkloadLine[], asOf: string): Promise<string> {
  const lines = withoutNames(workload);
  const saved: SavedReport = {
    report: analyzeWorkload(lines, { asOf, peak: false }),
    asOf,
    pricesCheckedOn: PRICES_CHECKED_ON,
  };
  const id = randomBytes(16).toString("base64url");
  await query("insert into reports (id, format_version, workload, result) values ($1, $2, $3::jsonb, $4::jsonb)", [
    id,
    FORMAT_VERSION,
    JSON.stringify(lines),
    JSON.stringify(saved),
  ]);
  return id;
}

export const isReportId = (id: unknown): id is string => typeof id === "string" && /^[\w-]{22}$/.test(id);

export async function loadReport(query: Query, id: string): Promise<SavedReport | null> {
  if (!isReportId(id)) return null;
  const rows = await query("select result from reports where id = $1 and format_version = $2", [id, FORMAT_VERSION]);
  return (rows[0]?.result as SavedReport | undefined) ?? null;
}
