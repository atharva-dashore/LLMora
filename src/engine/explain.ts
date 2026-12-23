import { getTier } from "@/catalog/tiers";
import type { Model, Task, Tier } from "@/catalog/types";
import type { LineReport } from "./types";

export const TIER_NAMES: Record<Tier, string> = { 1: "frontier", 2: "strong", 3: "capable" };

export const TASK_NAMES: Record<Task, string> = {
  chat: "chat",
  classification: "classification and extraction",
  summarisation: "summarisation",
  code: "code generation",
  rag: "RAG and Q&A",
  agentic: "agentic, multi-step work",
};

const percent = (share: number) => `${Math.round(share * 100)}%`;

interface Priced {
  model: Model;
  tier: Tier;
  finalCost: number;
}

export function describeTradeOff(option: Priced, best: Priced): string {
  const peak = option.model.peakPrices ? " Priced off-peak; weekday peak hours cost twice as much." : "";
  return compareWithBest(option, best) + peak;
}

function compareWithBest(option: Priced, best: Priced): string {
  if (option.model.id === best.model.id) return "Lowest total cost that meets your quality need.";
  const ratio = best.finalCost > 0 ? option.finalCost / best.finalCost : 1;
  const extra =
    ratio >= 2 ? `${ratio.toFixed(1)}x the cost of` : ratio >= 1.01 ? `${percent(ratio - 1)} more than` : "About the same cost as";
  if (option.tier < best.tier) {
    return `${extra} the best pick, but ${TIER_NAMES[option.tier]} instead of ${TIER_NAMES[best.tier]} on this task.`;
  }
  if (option.tier > best.tier) {
    return `${extra} the best pick and a lower tier on this task.`;
  }
  return `${extra} the best pick at the same quality tier.`;
}

type Draft = Omit<LineReport, "reason" | "notes" | "assumptions">;

/** Short advice shown under the reason. */
export function listNotes(report: Draft, extraSaving: number): string[] {
  const { currentModel, action, impact } = report;
  const notes: string[] = [];
  if (impact === "low") {
    notes.push(
      `Low impact: this saves about $${extraSaving.toFixed(2)} a month beyond tuning ${currentModel.name}, so it may not repay the work.`,
    );
  }
  if (action !== "keep") notes.push("Test the new model on your own prompts before you change anything.");
  if (currentModel.retiresOn && action !== "switch") {
    notes.push(`${currentModel.name} shuts down on ${currentModel.retiresOn}, so plan a move anyway.`);
  }
  return notes;
}

/** One sentence on why this is the recommendation. */
export function describeReason(report: Draft): string {
  const { action, currentModel, recommendedModel, line, levers } = report;
  if (action === "switch") {
    const tier = getTier(recommendedModel.id, line.task);
    const name = tier ? TIER_NAMES[tier] : "suitable";
    return `Public benchmark scores put ${recommendedModel.name} in our "${name}" group for ${TASK_NAMES[line.task]}, which fits your requirement at a lower price than ${currentModel.name}.`;
  }
  if (action === "route") {
    return `${recommendedModel.name} can take the easiest requests for less, while ${currentModel.name} keeps the harder ones.`;
  }
  const helpful = levers.filter((l) => l.lever !== "downgrade" && l.saving > 0.005);
  if (helpful.length === 0) {
    return `${currentModel.name} is already an efficient choice here, so we recommend no change.`;
  }
  const cachingStep =
    currentModel.cache.activation === "automatic"
      ? "putting the repeated part of the prompt first lets its automatic caching apply"
      : "turning on prompt caching lowers the cost of repeated input";
  const steps = helpful.map((l) =>
    l.lever === "caching" ? cachingStep : "batch pricing is cheaper for work that can wait",
  );
  return `${currentModel.name} is still the best fit, and ${steps.join(", and ")}.`;
}

type HitRates = { model: Model; hitRates: number[] }[];

const describeHitRates = (rates: HitRates) =>
  rates
    .map((r) => `${r.hitRates.map(percent).join(" live and ")}${r.hitRates.length > 1 ? " batch" : ""} on ${r.model.name}`)
    .join(", ");

/** The estimates a reader needs to know about before trusting this line's savings. */
export function listAssumptions(
  report: Draft,
  easyShare: number,
  hitRates: { recommended: HitRates; todayIfActive: HitRates },
): string[] {
  const { action, currentModel, recommendedModel, line } = report;
  const models = [currentModel, recommendedModel];
  const notes: string[] = [];
  if (action !== "keep") {
    notes.push("Quality groups come from public benchmarks. They are evidence, not proof that a model suits your task.");
  }
  if (action === "route") {
    notes.push(
      `Assumes ${percent(easyShare)} of requests are easy enough for ${recommendedModel.name}. This is an estimate you can change, not a guaranteed saving.`,
    );
  }
  if (hitRates.recommended.length > 0) {
    const origin = line.cacheHitRate === undefined ? "estimated from evenly spread traffic" : "based on the rate you set";
    notes.push(`Assumed cache hit rate: ${describeHitRates(hitRates.recommended)}, ${origin}. Providers do not guarantee cache hits.`);
  }
  if (hitRates.todayIfActive.length > 0) {
    notes.push(
      `${currentModel.name} can cache repeated prompts automatically. We don't assume it does: today's cost is at full price. The scenario shows the effect at an assumed hit rate of ${describeHitRates(hitRates.todayIfActive)}.`,
    );
  }
  if (models.some((m) => m.peakPrices)) {
    notes.push("DeepSeek is priced at its off-peak rate. Its peak hours (weekdays 01:00-04:00 and 06:00-10:00 UTC) cost twice as much.");
  }
  if (models.some((m) => m.cache.upcoming)) {
    notes.push("Gemini 4 is priced at the rates in force on the report date. Paid cache writes start on 2027-01-12; turn writes off for prompts that don't repeat.");
  }
  return notes;
}
