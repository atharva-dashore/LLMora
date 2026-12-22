import { describe, expect, it } from "vitest";
import { getModel } from "@/catalog/models";
import { cacheHitRate, monthlyCost } from "@/engine/cost";
import { makeLine } from "../helpers";

const cost = (id: string, line = makeLine(), caching = false, batching = false) =>
  monthlyCost(line, { split: [{ model: getModel(id), share: 1 }], caching, batching });

describe("current monthly cost", () => {
  it("multiplies requests by published input and output prices", () => {
    // 40,000 x (3,000 x $2.50 + 400 x $10) / 1M
    expect(cost("gpt-4o")).toBeCloseTo(460, 6);
  });

  it("uses the long-context price when a request passes the provider's threshold", () => {
    const line = makeLine({ requestsPerMonth: 1_000, inputTokens: 200_000, outputTokens: 1_000 });
    // Haiku 5.5 over 100k input tokens: $0.50 in / $2.50 out
    expect(cost("claude-haiku-5-5", line)).toBeCloseTo(102.5, 6);
  });
});

describe("prompt caching", () => {
  it("charges reads for hits and writes for misses", () => {
    const line = makeLine({ requestsPerMonth: 1_000_000, inputTokens: 2_000, outputTokens: 0, repeatedPrefixShare: 0.5 });
    // Busy enough for the 90% cap. Prefix price = 0.9 x $0.10 + 0.1 x $2.50 = $0.34; the rest is $2.
    expect(cost("claude-sonnet-5-6", line, true)).toBeCloseTo(1_000 * 0.34 + 1_000 * 2, 6);
  });

  it("saves nothing when the repeated prefix is below the provider's minimum", () => {
    const line = makeLine({ inputTokens: 1_000, repeatedPrefixShare: 0.5 });
    expect(cost("gpt-6-2-sol", line, true)).toBe(cost("gpt-6-2-sol", line));
  });

  it("saves nothing when traffic is too low to reuse the cache", () => {
    const line = makeLine({ requestsPerMonth: 30, repeatedPrefixShare: 0.8 });
    expect(cost("claude-sonnet-5-6", line, true)).toBe(cost("claude-sonnet-5-6", line));
  });

  it("uses the hit rate set on the line, and keeps the lower cap for batch", () => {
    const line = makeLine({ requestsPerMonth: 1_000_000, inputTokens: 2_000, outputTokens: 0, repeatedPrefixShare: 0.5, cacheHitRate: 0.6 });
    // Prefix price = 0.6 x $0.10 + 0.4 x $2.50 = $1.06.
    expect(cost("claude-sonnet-5-6", line, true)).toBeCloseTo(1_000 * 1.06 + 1_000 * 2, 6);
    // Batch hits stop at 30%, where Sonnet's cache writes cost more ($1.78) but still beat $2.
    expect(cost("claude-sonnet-5-6", { ...line, batchableShare: 1 }, true, true)).toBeCloseTo((1_000 * 1.78 + 1_000 * 2) * 0.5, 6);
    expect(cost("claude-sonnet-5-6", { ...line, cacheHitRate: 0 }, true)).toBe(cost("claude-sonnet-5-6", line));
  });

  it("raises the hit rate with traffic but never above the cap", () => {
    expect(cacheHitRate(1_000, 5, 0.9)).toBeLessThan(cacheHitRate(10_000, 5, 0.9));
    expect(cacheHitRate(100_000_000, 5, 0.9)).toBe(0.9);
  });
});

describe("Gemini 4 implicit caching", () => {
  // Busy enough for the 90% cap. 5,000 of 10,000 input tokens repeat. Carbon: $4 input, $0.20 cached.
  const line = makeLine({ requestsPerMonth: 1_000_000, inputTokens: 10_000, outputTokens: 0, repeatedPrefixShare: 0.5 });
  const plan = { split: [{ model: getModel("gemini-4-carbon"), share: 1 }], caching: true, batching: false };
  const afterChange = { asOf: "2027-01-12", peak: false };

  it("adds no write charge before 2027-01-12", () => {
    // Prefix price = 0.9 x $0.20 + 0.1 x $4 = $0.58; the other 5,000 tokens cost $4.
    expect(monthlyCost(line, plan)).toBeCloseTo(5_000 * 0.58 + 5_000 * 4, 6);
    expect(monthlyCost(line, plan, { asOf: "2027-01-11", peak: false })).toBe(monthlyCost(line, plan));
  });

  it("bills uncached input at 1.25x from 2027-01-12, but never above writes turned off", () => {
    // Prefix price = 0.9 x $0.20 + 0.1 x $5 = $0.68; the rest is written at $5.
    expect(monthlyCost(line, plan, afterChange)).toBeCloseTo(5_000 * 0.68 + 5_000 * 5, 6);
    const rare = { ...line, requestsPerMonth: 30 };
    expect(monthlyCost(rare, plan, afterChange)).toBe(monthlyCost(rare, { ...plan, caching: false }));
  });

  it("keeps cache writes free in batch after the change", () => {
    const allBatch = { ...line, batchableShare: 1 };
    // Batch hit cap 30%: prefix = 0.3 x $0.20 + 0.7 x $4 = $2.86. Everything is then half price.
    const batchPlan = { ...plan, batching: true };
    const batchCost = (5_000 * 2.86 + 5_000 * 4) * 0.5;
    expect(monthlyCost(allBatch, batchPlan)).toBeCloseTo(batchCost, 6);
    expect(monthlyCost(allBatch, batchPlan, afterChange)).toBeCloseTo(batchCost, 6);
  });

  it("always bills the last 2,050 tokens at the full input rate", () => {
    const mostlyRepeated = { ...line, repeatedPrefixShare: 1 };
    expect(monthlyCost(mostlyRepeated, plan)).toBeCloseTo(7_950 * 0.58 + 2_050 * 4, 6);
  });
});

describe("batch pricing", () => {
  it("discounts only the share of traffic that can wait", () => {
    const line = makeLine({ batchableShare: 0.4 });
    expect(cost("gpt-4o", line, false, true)).toBeCloseTo(460 * (0.6 + 0.4 * 0.5), 6);
  });

  it("saves nothing where the provider publishes no batch discount", () => {
    const line = makeLine({ batchableShare: 1 });
    expect(cost("deepseek-v4-1-flash", line, false, true)).toBe(cost("deepseek-v4-1-flash", line));
  });

  it("does not stack caching on batch where the provider says it does not stack", () => {
    const line = makeLine({ batchableShare: 1, repeatedPrefixShare: 0.9 });
    expect(cost("gpt-oss-120b", line, true, true)).toBeCloseTo(cost("gpt-oss-120b", line) * 0.5, 6);
  });
});
