import { siteUrl } from "@/lib/siteUrl";
import { loadReport } from "@/reports/store";
import { readStorage } from "@/server/database";
import { countTry, hashedKey, visitorKey } from "@/server/rateLimit";
import { buildEmail, sendEmail } from "./email";
import type { LeadServices } from "./service";
import { forgetToken, saveLead } from "./store";

const LEADS_PER_HOUR = 5;
/** Resend's free plan allows 100 emails a day. */
const EMAILS_PER_DAY = 80;
/** Stops the form being used to flood someone else's inbox. */
const EMAILS_PER_ADDRESS_PER_DAY = 3;

export function createLeadServices(ip: string): LeadServices | null {
  const storage = readStorage();
  if (storage === null) return null;
  const { query, secret } = storage;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "LLMora <onboarding@resend.dev>";
  return {
    countTry: () => countTry(query, visitorKey("lead", ip, secret), LEADS_PER_HOUR),
    loadReport: (id) => loadReport(query, id),
    saveLead: (lead) => saveLead(query, lead),
    mayEmail: async (address) =>
      Boolean(apiKey) &&
      (await countTry(query, hashedKey("address", address, secret), EMAILS_PER_ADDRESS_PER_DAY, "day")) &&
      (await countTry(query, "emails", EMAILS_PER_DAY, "day")),
    sendReport: async (lead, leadId, { report }) => {
      if (!apiKey) throw new Error("RESEND_API_KEY is not set");
      const email = buildEmail({
        kind: lead.kind,
        report,
        reportUrl: `${siteUrl()}/r/${lead.reportId}`,
        forgetUrl: `${siteUrl()}/forget/${forgetToken(leadId, secret)}`,
      });
      await sendEmail(lead.email, email, apiKey, from);
    },
  };
}
