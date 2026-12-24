import type { SavedReport } from "@/reports/store";
import { logFailure } from "@/server/request";
import { leadSchema, type Lead, type LeadResult } from "./lead";

/** The outside world, passed in so every failure can be tested. */
export interface LeadServices {
  countTry: () => Promise<boolean>;
  loadReport: (id: string) => Promise<SavedReport | null>;
  /** Null when this request was already saved. */
  saveLead: (lead: Lead) => Promise<string | null>;
  /** False when no email may be sent: email is off, or a daily limit is reached. */
  mayEmail: (address: string) => Promise<boolean>;
  sendReport: (lead: Lead, leadId: string, saved: SavedReport) => Promise<void>;
}

/** The lead is saved before the email is sent, so an email problem never loses it. */
export async function runLead(input: unknown, services: LeadServices | null): Promise<LeadResult> {
  if (services === null) return { ok: false, reason: "off" };
  const parsed = leadSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  // Asking for a call is itself permission to be contacted.
  const lead = { ...parsed.data, contactOk: parsed.data.contactOk || parsed.data.kind === "call" };

  let saved: SavedReport | null;
  let leadId: string | null;
  try {
    if (!(await services.countTry())) return { ok: false, reason: "too-many" };
    saved = await services.loadReport(lead.reportId);
    if (saved === null) return { ok: false, reason: "invalid" };
    leadId = await services.saveLead(lead);
  } catch (error) {
    logFailure("Saving a lead", error);
    return { ok: false, reason: "failed" };
  }

  // A repeat looks the same as an unsent email, so nobody can test whether an address signed up.
  if (leadId === null) return { ok: true, status: "saved" };
  try {
    if (!(await services.mayEmail(lead.email))) return { ok: true, status: "saved" };
    await services.sendReport(lead, leadId, saved);
    return { ok: true, status: "sent" };
  } catch (error) {
    logFailure("Sending a report", error);
    return { ok: true, status: "saved" };
  }
}
