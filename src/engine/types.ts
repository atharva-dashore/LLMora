import type { Model, Task, Tier } from "@/catalog/types";

export const QUALITY_NEEDS = ["frontier", "good-enough", "cheapest"] as const;
export type QualityNeed = (typeof QUALITY_NEEDS)[number];

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: Task;
  quality: QualityNeed;
  /** 0-1: share of input tokens that is the same on every request. */
  repeatedPrefixShare: number;
  /** 0-1: share of requests that can wait up to 24 hours. */
  batchableShare: number;
  /** 0-1: share of requests a small model could handle. Defaults to our estimate for the task. */
  easyShare?: number;
  /** 0-1: the user's own cache hit rate for live requests. Defaults to an estimate from traffic. */
  cacheHitRate?: number;
  /** Set only when the user says so. We never assume caching is already active. */
  alreadyCaching?: boolean;
  alreadyBatching?: boolean;
}

export type LeverId = "downgrade" | "routing" | "caching" | "batch";

export interface LeverSaving {
  lever: LeverId;
  /** USD per month, measured against the cost left by the previous lever. */
  saving: number;
}

/** How much a model change saves beyond tuning the current model. "low" means it may not repay the work. */
export type Impact = "none" | "low" | "meaningful";

export interface ModelOption {
  model: Model;
  tier: Tier;
  monthlyCost: number;
  /** USD per month saved compared with keeping the current model, fully tuned. */
  extraSaving: number;
  impact: Impact;
  tradeOff: string;
}

/** The same recommendation priced under a different rate or caching outcome. */
export interface Scenario {
  id: "deepseek-peak" | "announced-prices" | "caching-already-active" | "no-cache-hits";
  label: string;
  currentCost: number;
  optimisedCost: number;
  /** Negative when the recommendation would cost more than today under these rates. */
  saving: number;
}

export interface LineReport {
  line: WorkloadLine;
  currentModel: Model;
  currentCost: number;
  optimisedCost: number;
  saving: number;
  action: "switch" | "route" | "keep";
  recommendedModel: Model;
  levers: LeverSaving[];
  options: ModelOption[];
  /** Impact of the model change alone. "none" when we keep the current model. */
  impact: Impact;
  /** Empty when no other rate or caching outcome changes this line. */
  scenarios: Scenario[];
  /** One sentence: why this is the recommendation. */
  reason: string;
  /** Things to know before acting: low impact, testing advice, a model being shut down. */
  notes: string[];
  /** Plain-English estimates behind this line, to be shown next to the savings. */
  assumptions: string[];
  /** For "must stay frontier" lines: an idea to test, never counted in the savings. */
  routingIdea: { model: Model; easyShare: number; extraSaving: number } | null;
}

export type SavingsBand = "high" | "normal" | "low";

export interface WorkloadReport {
  lines: LineReport[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySaving: number;
  annualSaving: number;
  levers: LeverSaving[];
  /** Totals if a line's scenario applied. Lines they don't affect keep their cost. */
  scenarios: Scenario[];
  band: SavingsBand;
  /** Meterline's assumed 20% off what remains. Shown separately, never in the headline. */
  committedCapacitySaving: number;
  /** The same 20% off today's bill, if the team keeps its current models and changes nothing else. */
  committedCapacityIfUnchanged: number;
}
