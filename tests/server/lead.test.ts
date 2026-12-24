import { afterEach, describe, expect, it, vi } from "vitest";
import { analyzeWorkload } from "@/engine/analyze";
import { buildEmail, sendEmail } from "@/leads/email";
import { runLead, type LeadServices } from "@/leads/service";
import { formatUsd } from "@/lib/format";
import { siteUrl } from "@/lib/siteUrl";
import { makeLine } from "../helpers";

const report = analyzeWorkload([makeLine()], { asOf: "2026-12-24", peak: false });
const SAVED = { report, asOf: "2026-12-24", pricesCheckedOn: "2026-12-22" };
const INPUT = {
  reportId: "a".repeat(22), kind: "report", email: " Jane@Example.com ", company: "", role: "CTO", spendBand: "", contactOk: false,
};

function services(change: Partial<LeadServices> = {}) {
  return {
    countTry: vi.fn(async () => true),
    loadReport: vi.fn(async () => SAVED),
    saveLead: vi.fn(async () => "1"),
    mayEmail: vi.fn(async () => true),
    sendReport: vi.fn(async () => {}),
    ...change,
  };
}
const fail = async () => Promise.reject(new Error("down"));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("lead form", () => {
  it("cleans the details, saves them and sends the report", async () => {
    const s = services();
    expect(await runLead(INPUT, s)).toEqual({ ok: true, status: "sent" });
    const lead = { reportId: INPUT.reportId, kind: "report", email: "jane@example.com", company: null, role: "CTO", spendBand: null, contactOk: false };
    expect(s.saveLead).toHaveBeenCalledWith(lead);
    expect(s.sendReport).toHaveBeenCalledWith(lead, "1", SAVED);
  });

  it("treats a call request as permission to be contacted", async () => {
    const s = services();
    await runLead({ ...INPUT, kind: "call" }, s);
    expect(s.saveLead).toHaveBeenCalledWith(expect.objectContaining({ kind: "call", contactOk: true }));
  });

  it("rejects bad input before touching the database", async () => {
    const s = services();
    for (const bad of [null, {}, { ...INPUT, email: "nope" }, { ...INPUT, email: `${"a".repeat(250)}@b.co` }, { ...INPUT, company: "x".repeat(101) }, { ...INPUT, kind: "spam" }, { ...INPUT, spendBand: "lots" }]) {
      expect(await runLead(bad, s)).toEqual({ ok: false, reason: "invalid" });
    }
    expect(s.countTry).not.toHaveBeenCalled();
  });

  it("stops at the rate limit, for unknown reports and without a database", async () => {
    const limited = services({ countTry: async () => false });
    expect(await runLead(INPUT, limited)).toEqual({ ok: false, reason: "too-many" });
    expect(limited.saveLead).not.toHaveBeenCalled();
    expect(await runLead(INPUT, services({ loadReport: async () => null }))).toEqual({ ok: false, reason: "invalid" });
    expect(await runLead(INPUT, null)).toEqual({ ok: false, reason: "off" });
  });

  it("keeps the lead when the email can't be sent, and says so", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    for (const change of [{ mayEmail: async () => false }, { mayEmail: fail }, { sendReport: fail }]) {
      const s = services(change);
      expect(await runLead(INPUT, s)).toEqual({ ok: true, status: "saved" });
      expect(s.saveLead).toHaveBeenCalledOnce();
    }
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await runLead(INPUT, services({ saveLead: fail }))).toEqual({ ok: false, reason: "failed" });
  });

  it("does not send a second email for a repeated request", async () => {
    const s = services({ saveLead: async () => null });
    expect(await runLead(INPUT, s)).toEqual({ ok: true, status: "saved" });
    expect(s.sendReport).not.toHaveBeenCalled();
  });
});

describe("report email", () => {
  const links = { reportUrl: "https://site.test/r/abc", forgetUrl: "https://site.test/forget/1.x" };

  it("has the savings, the report link and the delete link", () => {
    const email = buildEmail({ kind: "report", report, ...links });
    expect(email.subject).toMatch(/save \$[\d,]+ a year/);
    for (const body of [email.text, email.html]) {
      expect(body).toContain(links.reportUrl);
      expect(body).toContain(links.forgetUrl);
      expect(body).toContain("$460");
    }
  });

  it("does not promise savings when there are few", () => {
    const email = buildEmail({ kind: "price_alert", report: { ...report, band: "low" }, ...links });
    expect(email.subject).toBe("Your LLM cost report");
    expect(email.text).toContain("little worth changing");
  });

  it("never shows a small cost as free", () => {
    expect([0, 1e-12, 0.003, 1.034, 5600].map(formatUsd)).toEqual(["$0", "$0", "under $0.01", "$1.03", "$5,600"]);
  });

  it("treats a refusal from the email service as a failure", async () => {
    const email = buildEmail({ kind: "report", report, ...links });
    await expect(sendEmail("a@b.co", email, "key", "x@y.z", async () => new Response("", { status: 403 }))).rejects.toThrow("403");
  });

  it("builds links from settings, never from the request", () => {
    vi.stubEnv("SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "llmora.test");
    expect(siteUrl()).toBe("https://llmora.test");
    vi.stubEnv("SITE_URL", "https://example.com/");
    expect(siteUrl()).toBe("https://example.com");
  });
});
