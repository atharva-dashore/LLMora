import type { Task, Tier } from "@/catalog/types";
import type { QualityNeed } from "./types";

/** Every number the engine assumes rather than reads from a pricing page. All are shown to users. */

export const MINUTES_PER_MONTH = 30 * 24 * 60;

/** Even busy prompts miss sometimes: deploys, evictions and parallel first requests. */
export const MAX_CACHE_HIT_RATE = 0.9;

/** Batch jobs run in any order, so cache hits there are best-effort. */
export const MAX_BATCH_CACHE_HIT_RATE = 0.3;

/** A model change that saves less than either of these is still shown, but labelled low impact. */
export const LOW_IMPACT_SHARE = 0.1;
export const LOW_IMPACT_USD = 20;

/** Meterline's assumed flat committed-use discount, as given in the brief. */
export const COMMITTED_DISCOUNT = 0.2;

export const HIGH_SAVINGS_USD = 1000;
export const LOW_SAVINGS_USD = 50;

/**
 * Default share of requests assumed easy enough for a small model. Lower where mistakes compound.
 * These are our estimates, not measurements. A workload line can override its own with `easyShare`.
 */
export const EASY_SHARE: Record<Task, number> = {
  classification: 0.6,
  chat: 0.5,
  summarisation: 0.5,
  rag: 0.4,
  code: 0.3,
  agentic: 0.2,
};

/** The weakest tier each quality requirement accepts. */
export const WEAKEST_ALLOWED_TIER: Record<QualityNeed, Tier> = {
  frontier: 1,
  "good-enough": 2,
  cheapest: 3,
};
