import type { DraftLine } from "@/workload/draft";
import { MAX_DESCRIPTION, MIN_DESCRIPTION } from "./description";
import { parseExtraction } from "./extraction";
import { redact } from "./redact";
import { toDraft } from "./toDraft";

export type IntakeFailure = "off" | "invalid" | "too-many" | "cap" | "failed" | "nothing-found";
export type IntakeResult = { ok: true; lines: DraftLine[] } | { ok: false; reason: IntakeFailure };

/** The outside world, passed in so every failure can be tested. */
export interface IntakeServices {
  countTry: () => Promise<boolean>;
  reserveSpend: (description: string) => Promise<boolean>;
  askModel: (description: string) => Promise<string>;
}

/**
 * Checks run cheapest first, and nothing is sent to the LLM until both limits have passed.
 * If the database can't confirm a limit, we stop: an unknown limit is treated as reached.
 */
export async function runIntake(input: unknown, services: IntakeServices | null): Promise<IntakeResult> {
  if (services === null) return { ok: false, reason: "off" };
  if (typeof input !== "string") return { ok: false, reason: "invalid" };
  const description = input.trim();
  if (description.length < MIN_DESCRIPTION || description.length > MAX_DESCRIPTION) {
    return { ok: false, reason: "invalid" };
  }

  try {
    if (!(await services.countTry())) return { ok: false, reason: "too-many" };
    const safeText = redact(description);
    if (!(await services.reserveSpend(safeText))) return { ok: false, reason: "cap" };

    const extraction = parseExtraction(await services.askModel(safeText));
    if (extraction === null) return { ok: false, reason: "failed" };
    if (extraction.workloads.length === 0) return { ok: false, reason: "nothing-found" };
    return { ok: true, lines: toDraft(extraction, safeText) };
  } catch (error) {
    // Only our own messages are logged in full. Parser errors can quote the visitor's text.
    const own = error instanceof Error && error.name === "Error";
    console.error("Intake failed:", own ? error.message : error instanceof Error ? error.name : "unknown error");
    return { ok: false, reason: "failed" };
  }
}
