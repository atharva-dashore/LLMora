import { describe, expect, it } from "vitest";
import { MODELS } from "@/catalog/models";
import { getTier } from "@/catalog/tiers";
import { TASKS } from "@/catalog/types";
import { analyzeLine, analyzeWorkload } from "@/engine/analyze";
import { QUALITY_NEEDS } from "@/engine/types";
import { leverSaving, makeLine } from "../helpers";

describe("levers are not double-counted", () => {
  it("measures caching on the recommended model, not the one being replaced", () => {
    const line = makeLine({ repeatedPrefixShare: 0.6 });
    const report = analyzeLine(line);
    const oldModelCaching = analyzeLine({ ...line, modelId: report.recommendedModel.id });

    expect(report.action).toBe("switch");
    expect(leverSaving(report, "caching")).toBeGreaterThan(0);
    // Caching is worth exactly what it is worth on the new model, not what GPT-4o would have saved.
    expect(leverSaving(report, "caching")).toBeCloseTo(leverSaving(oldModelCaching, "caching"), 6);
  });

  it("adds up to the total saving, with no negative lever, across the whole catalog", () => {
    for (const model of MODELS) {
      for (const task of TASKS) {
        for (const quality of QUALITY_NEEDS) {
          for (const already of [false, true]) {
            const report = analyzeLine(
              makeLine({
                modelId: model.id, task, quality, repeatedPrefixShare: 0.6, batchableShare: 0.5,
                alreadyCaching: already, alreadyBatching: already,
              }),
            );
            const context = `${model.id} ${task} ${quality} already=${already}`;
            const total = report.levers.reduce((sum, l) => sum + l.saving, 0);
            // The brief asks for a one-sentence reason. Dots inside names such as 5.5 don't count.
            expect(report.reason.match(/\.(?!\d)/g), context).toHaveLength(1);
            expect(total, context).toBeCloseTo(report.currentCost - report.optimisedCost, 6);
            for (const l of report.levers) expect(l.saving, `${context} ${l.lever}`).toBeGreaterThan(-1e-9);
          }
        }
      }
    }
  });

  it("does not credit levers the user already uses", () => {
    const line = makeLine({ modelId: "claude-haiku-5-5", repeatedPrefixShare: 0.6, batchableShare: 0.5 });
    const report = analyzeLine({ ...line, alreadyCaching: true, alreadyBatching: true });
    expect(leverSaving(report, "caching")).toBe(0);
    expect(leverSaving(report, "batch")).toBe(0);
  });
});

describe("model recommendations", () => {
  it("only offers models whose tier meets the requirement", () => {
    const limits = { frontier: 1, "good-enough": 2, cheapest: 3 } as const;
    for (const quality of QUALITY_NEEDS) {
      const { options } = analyzeLine(makeLine({ modelId: "claude-fable-5-2", quality }));
      expect(options.length).toBeGreaterThan(0);
      for (const o of options) expect(o.tier).toBeLessThanOrEqual(limits[quality]);
    }
  });

  it("never recommends a legacy model or one too small for the request", () => {
    const report = analyzeLine(
      makeLine({ modelId: "claude-fable-5-2", quality: "cheapest", task: "classification", inputTokens: 150_000 }),
    );
    for (const { model } of report.options) {
      expect(model.role).not.toBe("legacy");
      expect(model.contextWindow).toBeGreaterThan(150_000);
    }
  });

  it("shows a small saving with a low-impact label instead of hiding it", () => {
    const report = analyzeLine(makeLine({ modelId: "claude-haiku-5-5" }));
    // $20.00 on Haiku 5.5 against $17.40 on Mistral 5 Nano.
    expect(report.action).toBe("switch");
    expect(report.saving).toBeCloseTo(2.6, 6);
    expect(report.impact).toBe("low");
    expect(report.options[0]).toMatchObject({ impact: "low" });
    expect(report.notes[0]).toContain("Low impact: this saves about $2.60 a month");
  });

  it("labels a large saving as meaningful and an unchanged model as no impact", () => {
    expect(analyzeLine(makeLine()).impact).toBe("meaningful");
    expect(analyzeLine(makeLine({ modelId: "mistral-5-nano" }))).toMatchObject({ action: "keep", impact: "none" });
  });

  it("uses the easy share set on the line and discloses it as an estimate", () => {
    const line = makeLine({ modelId: "gpt-6-1-terra", task: "code" });
    const byDefault = analyzeLine(line);
    const custom = analyzeLine({ ...line, easyShare: 0.15 });
    // Half the default 30% share gives half the routing saving.
    expect(leverSaving(custom, "routing")).toBeCloseTo(leverSaving(byDefault, "routing") / 2, 6);
    expect(byDefault.assumptions.join(" ")).toContain("Assumes 30% of requests");
    expect(custom.assumptions.join(" ")).toContain("Assumes 15% of requests");
    expect(custom.assumptions.join(" ")).toContain("not a guaranteed saving");
  });

  it("routes easy requests when no single cheaper model meets the need", () => {
    const report = analyzeLine(
      makeLine({ modelId: "gpt-6-1-terra", task: "code" }),
    );
    expect(report.action).toBe("route");
    expect(leverSaving(report, "routing")).toBeGreaterThan(0);
    expect(leverSaving(report, "downgrade")).toBe(0);
  });

  it("offers routing only as an uncounted idea when the line must stay frontier", () => {
    const report = analyzeLine(makeLine({ modelId: "claude-sonnet-5-6", quality: "frontier", requestsPerMonth: 500_000 }));
    expect(leverSaving(report, "routing")).toBe(0);
    expect(report.routingIdea?.extraSaving).toBeGreaterThan(0);
    expect(getTier(report.recommendedModel.id, "chat")).toBe(1);
  });

  it("warns when a model we keep is being shut down", () => {
    const report = analyzeLine(makeLine({ modelId: "gpt-4o-mini", quality: "frontier" }));
    expect(report.action).toBe("keep");
    expect(report.notes.join(" ")).toContain("2027-01-14");
  });
});

describe("other published rates", () => {
  it("prices DeepSeek off-peak and shows peak hours as a separate scenario", () => {
    const report = analyzeLine(makeLine({ modelId: "deepseek-v4-1-flash", quality: "frontier" }));
    // 40,000 x (3,000 x $0.15 + 400 x $0.60) / 1M, and double that at peak.
    expect(report.currentCost).toBeCloseTo(27.6, 6);
    expect(report.scenarios.map((s) => s.id)).toEqual(["deepseek-peak"]);
    expect(report.scenarios[0]!.currentCost).toBeCloseTo(55.2, 6);
    expect(report.assumptions.join(" ")).toContain("off-peak rate");
  });

  it("shows the announced Gemini 4 change until it starts, then uses it as the main price", () => {
    const line = makeLine({
      modelId: "gemini-4-carbon", requestsPerMonth: 1_000_000, inputTokens: 10_000, outputTokens: 0,
      repeatedPrefixShare: 0.5, alreadyCaching: true,
    });
    const before = analyzeLine(line);
    const after = analyzeLine(line, { asOf: "2027-01-12", peak: false });
    expect(before.scenarios.map((s) => s.id)).toEqual(["announced-prices", "no-cache-hits"]);
    expect(before.scenarios[0]!.currentCost).toBeCloseTo(after.currentCost, 6);
    expect(after.currentCost).toBeGreaterThan(before.currentCost);
    expect(after.scenarios.map((s) => s.id)).not.toContain("announced-prices");
  });

  it("adds scenarios up across lines, keeping unaffected lines at their normal cost", () => {
    const { scenarios } = analyzeWorkload([
      makeLine({ modelId: "deepseek-v4-1-flash", quality: "frontier" }),
      makeLine({ id: "line-2", modelId: "gpt-4o" }),
    ]);
    expect(scenarios).toHaveLength(1);
    expect(scenarios[0]!.currentCost).toBeCloseTo(55.2 + 460, 6);
  });

});

describe("caching assumptions", () => {
  const line = makeLine({ repeatedPrefixShare: 0.6 });
  const find = (l: typeof line, id: string) => analyzeLine(l).scenarios.find((s) => s.id === id);

  it("keeps today's cost at full price and shows automatic caching as a scenario", () => {
    expect(analyzeLine(line).currentCost).toBeCloseTo(460, 6);
    const custom = { ...line, cacheHitRate: 0.5 };
    // 72M repeated tokens, half of them read at $1.25 instead of $2.50 per 1M.
    expect(find(custom, "caching-already-active")!.currentCost).toBeCloseTo(460 - 36 * 1.25, 6);
    expect(find({ ...line, alreadyCaching: true }, "caching-already-active")).toBeUndefined();
    expect(find({ ...line, modelId: "claude-sonnet-4-6" }, "caching-already-active")).toBeUndefined();
  });

  it("shows what is left of the saving if caching gives nothing", () => {
    // Mistral 5 Nano at list price: 40,000 x (3,000 x $0.105 + 400 x $0.30) / 1M.
    expect(find(line, "no-cache-hits")!.optimisedCost).toBeCloseTo(17.4, 6);
  });

  it("discloses the assumed hit rate and whether the user set it", () => {
    const notes = (l: typeof line) => analyzeLine(l).assumptions.join(" ");
    expect(notes(line)).toMatch(/Assumed cache hit rate: \d+% on Mistral 5 Nano, estimated/);
    expect(notes({ ...line, cacheHitRate: 0.4 })).toContain("40% on Mistral 5 Nano, based on the rate you set");
    expect(notes(line)).toContain("do not guarantee cache hits");
    expect(notes(makeLine())).not.toContain("hit rate");
  });
});

describe("workload totals", () => {
  it("adds lines together and keeps Meterline's discount out of the headline", () => {
    const report = analyzeWorkload([makeLine(), makeLine({ id: "line-2", modelId: "claude-opus-5-6" })]);
    expect(report.currentMonthly).toBeCloseTo(460 + 800, 6);
    expect(report.annualSaving).toBeCloseTo((report.currentMonthly - report.optimisedMonthly) * 12, 6);
    expect(report.committedCapacitySaving).toBeCloseTo(report.optimisedMonthly * 0.2, 6);
    expect(report.committedCapacityIfUnchanged).toBeCloseTo(1_260 * 0.2, 6);
  });

  it("is honest about efficient setups and flags large savings", () => {
    const band = (o: object) => analyzeWorkload([makeLine(o)]).band;
    expect(band({ modelId: "claude-haiku-5-5" })).toBe("low");
    expect(band({ modelId: "claude-fable-5-2", requestsPerMonth: 200_000 })).toBe("high");
  });

  it("handles an empty workload", () => {
    expect(analyzeWorkload([])).toMatchObject({ currentMonthly: 0, monthlySaving: 0, band: "low" });
  });
});
