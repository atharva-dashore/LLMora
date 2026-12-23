import { describe, expect, it } from "vitest";
import { analyzeWorkload } from "@/engine/analyze";
import { BLANK_DRAFT, EXAMPLE_DRAFT, parseAmount, parseDraft, restoreDraft } from "@/workload/draft";

const example = EXAMPLE_DRAFT[0]!;
const errorsFor = (change: object) => {
  const result = parseDraft([{ ...example, ...change }]);
  return result.ok ? {} : result.errors[example.id]!;
};

describe("form input", () => {
  it("reads the ways people type large numbers and rejects the rest", () => {
    expect(["40,000", "40k", "1.5M", " 12 ", "1.1k"].map(parseAmount)).toEqual([40_000, 40_000, 1_500_000, 12, 1_100]);
    for (const text of ["", "abc", "-5", "4 0", "1e9"]) expect(parseAmount(text), text).toBeNaN();
  });

  it("turns the example into a workload the engine can price", () => {
    const result = parseDraft(EXAMPLE_DRAFT);
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
    expect(result.workload[0]).toMatchObject({ requestsPerMonth: 40_000, repeatedPrefixShare: 0.6, easyShare: undefined });
    // $460 for the bot, and 200,000 x (600 x $2.50 + 20 x $10) / 1M = $340 for tagging.
    expect(analyzeWorkload(result.workload).currentMonthly).toBeCloseTo(800, 6);
  });

  it("explains what is missing on each field of a blank form", () => {
    const result = parseDraft(BLANK_DRAFT);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const fields = Object.keys(result.errors["line-1"]!);
      expect(fields.sort()).toEqual(["inputTokens", "modelId", "outputTokens", "requestsPerMonth"]);
    }
  });

  it("rejects unknown models, impossible shares and prompts too long for the model", () => {
    expect(errorsFor({ modelId: "gpt-9" })).toHaveProperty("modelId");
    expect(errorsFor({ repeatedPrefixShare: "140" })).toHaveProperty("repeatedPrefixShare");
    expect(errorsFor({ requestsPerMonth: "0" })).toHaveProperty("requestsPerMonth");
    expect(errorsFor({ inputTokens: "128k", outputTokens: "1" }).inputTokens).toContain("128,000");
  });
});

describe("saved form", () => {
  it("survives a save and reload, including half-finished input", () => {
    const draft = [{ ...example, requestsPerMonth: "40" }, ...BLANK_DRAFT];
    expect(restoreDraft(JSON.stringify(draft))).toEqual(draft);
  });

  it("starts blank when saved data is missing, broken or outdated", () => {
    for (const saved of [null, "not json", "[]", '[{"id":"x"}]', "{}"]) {
      expect(restoreDraft(saved)).toEqual(BLANK_DRAFT);
    }
  });
});
