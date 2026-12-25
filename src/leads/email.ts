import type { WorkloadReport } from "@/engine/types";
import { formatUsd } from "@/lib/format";
import type { LeadKind } from "./lead";

const ENDPOINT = "https://api.resend.com/emails";
const TIMEOUT_MS = 8_000;

export interface Email {
  subject: string;
  text: string;
  html: string;
}

interface EmailParts {
  kind: LeadKind;
  report: Pick<WorkloadReport, "band" | "currentMonthly" | "optimisedMonthly" | "annualSaving">;
  reportUrl: string;
  forgetUrl: string;
}

const INTRO: Record<LeadKind, string> = {
  report: "Here is the LLM cost report you asked for.",
  price_alert: "We saved your request to hear when prices drop for your models. Here is your report.",
  call: "We saved your request for a call with Meterline. Here is your report.",
};

/** Contains nothing a visitor typed, so nobody can use the form to send their own words to others. */
export function buildEmail({ kind, report, reportUrl, forgetUrl }: EmailParts): Email {
  const { band, currentMonthly, optimisedMonthly, annualSaving } = report;
  const summary =
    band === "low"
      ? `You spend about ${formatUsd(currentMonthly)} a month, and we found little worth changing.`
      : `You spend about ${formatUsd(currentMonthly)} a month and could spend ${formatUsd(optimisedMonthly)}. That saves ${formatUsd(annualSaving)} a year.`;
  const notice = "You got this because someone entered this address on LLMora.";
  return {
    subject: band === "low" ? "Your LLM cost report" : `Your LLM cost report: save ${formatUsd(annualSaving)} a year`,
    text: `${INTRO[kind]}\n\n${summary}\n\nSee the full report: ${reportUrl}\n\n${notice} Delete these details: ${forgetUrl}\n`,
    html: `<div style="font-family:sans-serif;font-size:16px;line-height:1.5;color:#08160f;max-width:560px">
<p>${INTRO[kind]}</p>
<p>${summary}</p>
<p><a href="${reportUrl}" style="display:inline-block;background:#05130e;color:#ffffff;padding:12px 20px;border-radius:12px;text-decoration:none;font-weight:bold">See the full report</a></p>
<p style="font-size:14px;color:#52615a">${notice} <a href="${forgetUrl}" style="color:#52615a">Delete these details</a></p>
</div>`,
  };
}

/** Throws if Resend refuses the email or takes too long. */
export async function sendEmail(to: string, email: Email, apiKey: string, from: string, fetcher = fetch): Promise<void> {
  const response = await fetcher(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], ...email }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}`);
}
