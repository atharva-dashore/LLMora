import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Lead } from "@/leads/lead";
import { deleteLead, forgetToken, readForgetToken, saveLead } from "@/leads/store";
import { loadReport, saveReport, workloadSchema } from "@/reports/store";
import type { Query } from "@/server/database";
import { countTry } from "@/server/rateLimit";
import { makeLine } from "../helpers";

// A real Postgres running inside the test, used through the website's limited account.
const database = new PGlite();
const query: Query = async (sql, params) => (await database.query<Record<string, unknown>>(sql, params)).rows;

async function asOwner<T>(run: () => Promise<T>): Promise<T> {
  await database.exec("reset role");
  try {
    return await run();
  } finally {
    await database.exec("set role llmora_app");
  }
}
const allLeads = () => asOwner(() => query("select * from leads order by id", []));

const DATE = "2026-12-24";
const lead = (reportId: string, change: Partial<Lead> = {}): Lead => ({
  reportId, kind: "report", email: "jane@example.com", company: "Acme", role: null, spendBand: "1k-10k", contactOk: false, ...change,
});

beforeAll(async () => {
  await database.exec("create role llmora_app");
  await database.exec(readFileSync("db/intake.sql", "utf8"));
  await database.exec(readFileSync("db/schema.sql", "utf8"));
});
beforeEach(() => asOwner(() => database.exec("truncate reports, leads, rate_limits, llm_spend")));

describe("saved reports", () => {
  it("come back with the same numbers under a random id", async () => {
    const first = await saveReport(query, [makeLine()], DATE);
    const second = await saveReport(query, [makeLine()], DATE);
    expect(first).toMatch(/^[\w-]{22}$/);
    expect(second).not.toBe(first);
    const saved = await loadReport(query, first);
    expect(saved?.asOf).toBe(DATE);
    // The Day 1 hand calculation: 40,000 x (3,000 x $2.50 + 400 x $10) / 1M.
    expect(saved?.report.currentMonthly).toBeCloseTo(460, 6);
  });

  it("never contain the names a visitor typed", async () => {
    await saveReport(query, [makeLine({ id: "acme-id", label: "Acme secret bot" })], DATE);
    const stored = JSON.stringify(await query("select * from reports", []));
    expect(stored).not.toMatch(/acme/i);
  });

  it("only accept a valid workload of 1 to 10 lines", () => {
    const line = { ...makeLine(), alreadyCaching: false, alreadyBatching: false };
    expect(workloadSchema.safeParse([line]).success).toBe(true);
    for (const bad of [[], Array(11).fill(line), [{ ...line, modelId: "made-up" }], [{ ...line, requestsPerMonth: -1 }], null]) {
      expect(workloadSchema.safeParse(bad).success).toBe(false);
    }
  });

  it("return nothing for unknown or malformed ids", async () => {
    for (const id of ["a".repeat(22), "short", "' or 1=1 --"]) expect(await loadReport(query, id)).toBeNull();
  });
});

describe("leads", () => {
  it("record consent only when it was given", async () => {
    const id = await saveReport(query, [makeLine()], DATE);
    await saveLead(query, lead(id));
    await saveLead(query, lead(id, { kind: "call", contactOk: true }));
    const [plain, call] = await allLeads();
    expect(plain).toMatchObject({ email: "jane@example.com", contact_ok_at: null });
    expect(call?.contact_ok_at).toBeInstanceOf(Date);
  });

  it("are saved once per report, email and request", async () => {
    const id = await saveReport(query, [makeLine()], DATE);
    expect(await saveLead(query, lead(id))).not.toBeNull();
    expect(await saveLead(query, lead(id))).toBeNull();
    expect(await allLeads()).toHaveLength(1);
  });

  it("are deleted after 12 months, and one at a time through a delete link", async () => {
    const id = await saveReport(query, [makeLine()], DATE);
    await saveLead(query, lead(id, { email: "old@example.com" }));
    await asOwner(() => query("update leads set created_at = now() - interval '13 months'", []));
    const kept = await saveLead(query, lead(id, { email: "kept@example.com" }));
    const removed = await saveLead(query, lead(id, { email: "removed@example.com" }));
    await deleteLead(query, readForgetToken(forgetToken(removed!, "secret"), "secret")!);
    expect((await allLeads()).map((row) => String(row.id))).toEqual([kept]);
  });

  it("can't be deleted with a changed or guessed link", () => {
    const token = forgetToken("7", "secret");
    expect(readForgetToken(token, "secret")).toBe("7");
    for (const bad of [token.replace("7.", "8."), forgetToken("7", "other"), "7", "7.", "", null]) {
      expect(readForgetToken(bad, "secret")).toBeNull();
    }
  });
});

describe("the website's database account", () => {
  it("can't read emails or companies, or change reports", async () => {
    const id = await saveReport(query, [makeLine()], DATE);
    await saveLead(query, lead(id));
    for (const sql of [
      "select email from leads", "select company from leads", "select * from leads", "update leads set email = 'x@example.com'",
      "update reports set result = '{}'", "delete from reports", "drop table leads",
    ]) {
      await expect(query(sql, []), sql).rejects.toThrow(/permission denied|must be owner/);
    }
  });

  it("counts a daily limit across the whole day", async () => {
    const tries = [];
    for (let i = 0; i < 3; i++) tries.push(await countTry(query, "emails", 2, "day"));
    expect(tries).toEqual([true, true, false]);
  });
});
