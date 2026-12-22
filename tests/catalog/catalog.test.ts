import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BENCHMARKS } from "@/catalog/benchmarks";
import { MODELS } from "@/catalog/models";
import { deriveTier } from "@/catalog/tiers";
import { modelTiersDoc, pricingSourcesDoc } from "../../scripts/docs";

describe("catalog", () => {
  it("has unique ids and a published benchmark for every model we can recommend", () => {
    expect(new Set(MODELS.map((m) => m.id)).size).toBe(MODELS.length);
    for (const m of MODELS.filter((m) => m.role !== "legacy")) expect(BENCHMARKS[m.id], m.id).toBeDefined();
  });

  it("covers the six provider groups the brief requires", () => {
    const providers = new Set(MODELS.map((m) => m.provider));
    for (const id of ["openai", "anthropic", "google", "mistral", "deepseek"] as const) expect(providers).toContain(id);
    expect(providers.has("groq") || providers.has("together")).toBe(true);
  });

  it("marks a model down once, not twice, when only max-effort scores exist", () => {
    const scores = BENCHMARKS["mistral-5-flash"]!;
    expect(deriveTier("chat", scores)).toBe(2);
    expect(deriveTier("code", scores)).toBe(3);
  });

  it("drops models that often invent facts for RAG", () => {
    const luna = BENCHMARKS["gpt-6-luna"]!;
    expect(deriveTier("chat", luna)).toBe(3);
    expect(deriveTier("rag", luna)).toBeNull();
  });

  it("lists DeepSeek's peak rates at exactly double its off-peak rates, as published", () => {
    for (const { prices, peakPrices } of MODELS.filter((m) => m.provider === "deepseek")) {
      expect(peakPrices).toEqual({ input: prices.input * 2, output: prices.output * 2, cacheRead: prices.cacheRead! * 2 });
    }
  });

  it("keeps the generated docs in sync with the data", () => {
    const read = (file: string) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
    expect(read("PRICING_SOURCES.md")).toBe(pricingSourcesDoc());
    expect(read("MODEL_TIERS.md")).toBe(modelTiersDoc());
  });
});
