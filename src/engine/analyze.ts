import { getModel, MODELS } from "@/catalog/models";
import { getTier } from "@/catalog/tiers";
import type { Model, Tier } from "@/catalog/types";
import {
  COMMITTED_DISCOUNT,
  EASY_SHARE,
  HIGH_SAVINGS_USD,
  LOW_IMPACT_SHARE,
  LOW_IMPACT_USD,
  LOW_SAVINGS_USD,
  WEAKEST_ALLOWED_TIER,
} from "./assumptions";
import { assumedHitRates, monthlyCost, STANDARD_RATES, type Plan, type Rates } from "./cost";
import { describeReason, describeTradeOff, listAssumptions, listNotes } from "./explain";
import type {
  Impact,
  LeverId,
  LeverSaving,
  LineReport,
  ModelOption,
  SavingsBand,
  Scenario,
  WorkloadLine,
  WorkloadReport,
} from "./types";

interface Candidate {
  model: Model;
  tier: Tier;
  /** Cost with every lever this model supports, which is what the user would end up paying. */
  finalCost: number;
}

const single = (model: Model): Plan["split"] => [{ model, share: 1 }];
const inCents = (usd: number) => Math.round(usd * 100);
const easyShareOf = (line: WorkloadLine) => line.easyShare ?? EASY_SHARE[line.task];

/** Labels a model change by what it saves beyond tuning the current model. It never hides one. */
function impactOf(extraSaving: number, keepCost: number): Impact {
  if (inCents(extraSaving) <= 0) return "none";
  const small = extraSaving < LOW_IMPACT_USD || extraSaving < keepCost * LOW_IMPACT_SHARE;
  return small ? "low" : "meaningful";
}

/** Models that fit the task, tier and context window and beat today's bill like for like. */
function findCandidates(
  line: WorkloadLine,
  current: Model,
  weakestTier: Tier,
  rates: Rates,
): Candidate[] {
  const today = { caching: !!line.alreadyCaching, batching: !!line.alreadyBatching };
  const currentCost = monthlyCost(line, { split: single(current), ...today }, rates);
  // On a tie, staying with the same provider is less work than signing up with a new one.
  const newVendor = (c: Candidate) => (c.model.provider === current.provider ? 0 : 1);

  return MODELS.flatMap((model) => {
    const tier = getTier(model.id, line.task);
    const fits = line.inputTokens + line.outputTokens <= model.contextWindow;
    if (model.id === current.id || tier === null || tier > weakestTier || !fits) return [];
    if (monthlyCost(line, { split: single(model), ...today }, rates) >= currentCost) return [];
    const finalCost = monthlyCost(line, { split: single(model), caching: true, batching: true }, rates);
    return [{ model, tier, finalCost }];
  }).sort((a, b) => inCents(a.finalCost) - inCents(b.finalCost) || newVendor(a) - newVendor(b));
}

function routingSplit(line: WorkloadLine, current: Model, small: Model): Plan["split"] {
  const easy = easyShareOf(line);
  return [
    { model: small, share: easy },
    { model: current, share: 1 - easy },
  ];
}

/** Best pick, runner-up, and the cheapest option from a higher tier if one exists. */
function pickOptions(candidates: Candidate[], keepCost: number): ModelOption[] {
  const [best, runnerUp, third] = candidates;
  if (!best) return [];
  const chosen = [best];
  if (runnerUp) chosen.push(runnerUp);
  const safer = candidates.find((c) => c.tier < best.tier && !chosen.includes(c)) ?? third;
  if (safer) chosen.push(safer);
  return chosen.map(({ model, tier, finalCost }) => ({
    model,
    tier,
    monthlyCost: finalCost,
    extraSaving: keepCost - finalCost,
    impact: impactOf(keepCost - finalCost, keepCost),
    tradeOff: describeTradeOff({ model, tier, finalCost }, best),
  }));
}

/** Reprices the same recommendation under every other rate or caching outcome that changes it. */
function findScenarios(line: WorkloadLine, today: Plan, final: Plan, rates: Rates): Scenario[] {
  const models = [...today.split, ...final.split].map((part) => part.model);
  const scenario = (
    id: Scenario["id"],
    label: string,
    other: Rates,
    plans: { today: Plan; final: Plan } = { today, final },
  ): Scenario => {
    const currentCost = monthlyCost(line, plans.today, other);
    const optimisedCost = monthlyCost(line, plans.final, other);
    return { id, label, currentCost, optimisedCost, saving: currentCost - optimisedCost };
  };
  const scenarios: Scenario[] = [];
  if (!rates.peak && models.some((m) => m.peakPrices)) {
    scenarios.push(
      scenario("deepseek-peak", "If all DeepSeek traffic ran in its peak hours", { ...rates, peak: true }),
    );
  }
  const change = models.map((m) => m.cache.upcoming).find((c) => c && c.from > rates.asOf);
  if (change) {
    const label = `From ${change.from}, when Gemini 4 starts charging for cache writes`;
    scenarios.push(scenario("announced-prices", label, { ...rates, asOf: change.from }));
  }
  if (!today.caching && today.split.some((part) => part.model.cache.activation === "automatic")) {
    const label = "If automatic caching already lowers today's bill, at the assumed hit rate";
    const plans = { today: { ...today, caching: true }, final };
    scenarios.push(scenario("caching-already-active", label, rates, plans));
  }
  const noCaching = { today: { ...today, caching: false }, final: { ...final, caching: false } };
  scenarios.push(scenario("no-cache-hits", "If caching gives no savings at all", rates, noCaching));

  const costs = [monthlyCost(line, today, rates), monthlyCost(line, final, rates)].map(inCents);
  return scenarios.filter(
    (s) => inCents(s.currentCost) !== costs[0] || inCents(s.optimisedCost) !== costs[1],
  );
}

export function analyzeLine(line: WorkloadLine, rates: Rates = STANDARD_RATES): LineReport {
  const current = getModel(line.modelId);
  const today: Plan = {
    split: single(current),
    caching: !!line.alreadyCaching,
    batching: !!line.alreadyBatching,
  };
  const currentCost = monthlyCost(line, today, rates);
  const keepCost = monthlyCost(line, { split: today.split, caching: true, batching: true }, rates);

  const candidates = findCandidates(line, current, WEAKEST_ALLOWED_TIER[line.quality], rates);
  const best = candidates[0];
  const small = findCandidates(line, current, 3, rates)[0];
  const routed = small && routingSplit(line, current, small.model);
  const routedCost = routed
    ? monthlyCost(line, { split: routed, caching: true, batching: true }, rates)
    : Infinity;

  // Step 1: choose the model first, because it sets the cache and batch prices that follow.
  // Any real saving counts; small ones are labelled low impact instead of being hidden.
  const saves = (cost: number) => inCents(keepCost - cost) > 0;
  const switchCost = best?.finalCost ?? Infinity;
  const mayRoute = line.quality !== "frontier";
  let action: LineReport["action"] = "keep";
  let split = today.split;
  if (best && saves(switchCost) && (!mayRoute || switchCost <= routedCost)) {
    action = "switch";
    split = single(best.model);
  } else if (mayRoute && routed && saves(routedCost)) {
    action = "route";
    split = routed;
  }

  // Steps 2 and 3: each lever is measured against the cost the previous one left behind,
  // so the savings always add up to the total and nothing is counted twice.
  const steps: [LeverId, Plan][] = [
    [action === "route" ? "routing" : "downgrade", { ...today, split }],
    ["caching", { ...today, split, caching: true }],
    ["batch", { split, caching: true, batching: true }],
  ];
  const levers: LeverSaving[] = [];
  let remaining = currentCost;
  for (const [lever, plan] of steps) {
    const cost = monthlyCost(line, plan, rates);
    levers.push({ lever, saving: remaining - cost });
    remaining = cost;
  }

  const recommendedModel = split[0]!.model;
  const routingIdea =
    line.quality === "frontier" && routed && small && routedCost < remaining
      ? { model: small.model, easyShare: easyShareOf(line), extraSaving: remaining - routedCost }
      : null;

  const report = {
    line,
    currentModel: current,
    currentCost,
    optimisedCost: remaining,
    saving: currentCost - remaining,
    action,
    recommendedModel,
    levers,
    options: pickOptions(candidates, keepCost),
    impact: action === "keep" ? ("none" as const) : impactOf(keepCost - remaining, keepCost),
    scenarios: findScenarios(line, today, { split, caching: true, batching: true }, rates),
    routingIdea,
  };
  const finalPlan: Plan = { split, caching: true, batching: true };
  const hitRates = {
    recommended: assumedHitRates(line, finalPlan, rates),
    // Only relevant when automatic caching may already lower a bill we price at the full rate.
    todayIfActive: report.scenarios.some((s) => s.id === "caching-already-active")
      ? assumedHitRates(line, { ...today, caching: true }, rates)
      : [],
  };

  return {
    ...report,
    reason: describeReason(report),
    notes: listNotes(report, keepCost - remaining),
    assumptions: listAssumptions(report, easyShareOf(line), hitRates),
  };
}

function savingsBand(monthlySaving: number): SavingsBand {
  if (monthlySaving > HIGH_SAVINGS_USD) return "high";
  return monthlySaving < LOW_SAVINGS_USD ? "low" : "normal";
}

/** Totals per scenario. A line the scenario does not affect keeps its standard cost. */
function sumScenarios(lines: LineReport[]): Scenario[] {
  const seen = new Map(lines.flatMap((l) => l.scenarios).map((s) => [s.id, s.label]));
  return [...seen].map(([id, label]) => {
    const parts = lines.map((l) => l.scenarios.find((s) => s.id === id) ?? l);
    const currentCost = parts.reduce((t, p) => t + p.currentCost, 0);
    const optimisedCost = parts.reduce((t, p) => t + p.optimisedCost, 0);
    return { id, label, currentCost, optimisedCost, saving: currentCost - optimisedCost };
  });
}

export function analyzeWorkload(
  workload: WorkloadLine[],
  rates: Rates = STANDARD_RATES,
): WorkloadReport {
  const lines = workload.map((line) => analyzeLine(line, rates));
  const sum = (pick: (line: LineReport) => number) => lines.reduce((t, l) => t + pick(l), 0);
  const leverTotal = (lever: LeverId) =>
    sum((l) => l.levers.find((entry) => entry.lever === lever)?.saving ?? 0);

  const currentMonthly = sum((l) => l.currentCost);
  const optimisedMonthly = sum((l) => l.optimisedCost);
  const monthlySaving = currentMonthly - optimisedMonthly;
  const leverIds: LeverId[] = ["downgrade", "routing", "caching", "batch"];

  return {
    lines,
    currentMonthly,
    optimisedMonthly,
    monthlySaving,
    annualSaving: monthlySaving * 12,
    levers: leverIds.map((lever) => ({ lever, saving: leverTotal(lever) })),
    scenarios: sumScenarios(lines),
    band: savingsBand(monthlySaving),
    committedCapacitySaving: optimisedMonthly * COMMITTED_DISCOUNT,
    committedCapacityIfUnchanged: currentMonthly * COMMITTED_DISCOUNT,
  };
}
