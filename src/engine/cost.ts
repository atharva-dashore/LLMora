import { PRICES_CHECKED_ON, PROVIDERS } from "@/catalog/providers";
import type { CacheOption, Model, TokenPrices } from "@/catalog/types";
import {
  MAX_BATCH_CACHE_HIT_RATE,
  MAX_CACHE_HIT_RATE,
  MINUTES_PER_MONTH,
} from "./assumptions";
import type { WorkloadLine } from "./types";

const PER_MILLION = 1_000_000;

/** A complete way of running one workload line. Every lever is a change from one plan to another. */
export interface Plan {
  /** Traffic split across models. Shares add up to 1. */
  split: { model: Model; share: number }[];
  caching: boolean;
  batching: boolean;
}

/** Which published rates to use when a provider has more than one. */
export interface Rates {
  /** ISO date. Decides whether an announced price change has started. */
  asOf: string;
  peak: boolean;
}

export const STANDARD_RATES: Rates = { asOf: PRICES_CHECKED_ON, peak: false };

export function pricesFor(model: Model, inputTokens: number, rates = STANDARD_RATES): TokenPrices {
  if (rates.peak && model.peakPrices) return model.peakPrices;
  return model.longContext && inputTokens > model.longContext.aboveInputTokens
    ? model.longContext.prices
    : model.prices;
}

function listCostPerRequest(model: Model, line: WorkloadLine, rates: Rates): number {
  const price = pricesFor(model, line.inputTokens, rates);
  return (line.inputTokens * price.input + line.outputTokens * price.output) / PER_MILLION;
}

/**
 * Chance that the previous request arrived within the cache lifetime, assuming requests
 * arrive at random but evenly over the month. Each hit renews the entry.
 */
export function cacheHitRate(requestsPerMonth: number, ttlMinutes: number, cap: number): number {
  const requestsPerLifetime = (requestsPerMonth / MINUTES_PER_MONTH) * ttlMinutes;
  return Math.min(cap, 1 - Math.exp(-requestsPerLifetime));
}

interface RequestCost {
  cost: number;
  /** Assumed hit rate behind the cost, or null when caching is off or does not pay. */
  hitRate: number | null;
}

/** Cheapest caching setup for one request, or the list cost when caching does not pay. */
function cachedCostPerRequest(
  model: Model,
  line: WorkloadLine,
  requestsPerMonth: number,
  mode: "live" | "batch",
  rates: Rates,
): RequestCost {
  const listCost = listCostPerRequest(model, line, rates);
  const uncached: RequestCost = { cost: listCost, hitRate: null };
  const price = pricesFor(model, line.inputTokens, rates);
  const { minPrefixTokens, uncachedTailTokens = 0, options, upcoming } = model.cache;
  const prefix = line.inputTokens * line.repeatedPrefixShare;
  const cacheRead = price.cacheRead;
  if (cacheRead === null || prefix < minPrefixTokens) return uncached;

  const cached = Math.min(prefix, line.inputTokens - uncachedTailTokens);
  const cap = mode === "live" ? MAX_CACHE_HIT_RATE : MAX_BATCH_CACHE_HIT_RATE;
  // Announced changes cover live requests only: Google keeps cache writes free in batch.
  const change = mode === "live" && upcoming && rates.asOf >= upcoming.from ? upcoming : null;

  const setups = (change?.options ?? options).map(({ ttlMinutes, writeMultiplier }: CacheOption) => {
    const hit =
      line.cacheHitRate === undefined
        ? cacheHitRate(requestsPerMonth, ttlMinutes, cap)
        : Math.min(line.cacheHitRate, mode === "batch" ? cap : 1);
    const prefixPrice = hit * cacheRead + (1 - hit) * price.input * writeMultiplier;
    const restWritten = change?.writesAllUncachedInput ? line.inputTokens - cached : 0;
    const extra =
      cached * (prefixPrice - price.input) + restWritten * price.input * (writeMultiplier - 1);
    return { cost: listCost + extra / PER_MILLION, hitRate: hit };
  });
  return setups.reduce((best, setup) => (setup.cost < best.cost ? setup : best), uncached);
}

function modelMonthlyCost(
  model: Model,
  line: WorkloadLine,
  requests: number,
  caching: boolean,
  batching: boolean,
  rates: Rates,
): { cost: number; hitRates: number[] } {
  const uncached = { cost: listCostPerRequest(model, line, rates), hitRate: null };
  const perRequest = (volume: number, mode: "live" | "batch"): RequestCost =>
    caching ? cachedCostPerRequest(model, line, volume, mode, rates) : uncached;
  const usedRates = (...parts: RequestCost[]) => parts.flatMap((part) => part.hitRate ?? []);

  const onlyLive = perRequest(requests, "live");
  const allLive = { cost: requests * onlyLive.cost, hitRates: usedRates(onlyLive) };
  const discount = PROVIDERS[model.provider].batchDiscount;
  if (!batching || discount === 0) return allLive;

  const batched = requests * line.batchableShare;
  const live = requests - batched;
  const batchBase = model.cache.stacksWithBatch
    ? perRequest(batched, "batch")
    : uncached;
  const liveBase = perRequest(live, "live");
  const withBatch = live * liveBase.cost + batched * batchBase.cost * (1 - discount);

  // A well-cached prompt can already be cheaper than batching it.
  if (allLive.cost <= withBatch) return allLive;
  return { cost: withBatch, hitRates: usedRates(liveBase, ...(batched > 0 ? [batchBase] : [])) };
}

/** USD per month for running a workload line under a plan. */
export function monthlyCost(line: WorkloadLine, plan: Plan, rates = STANDARD_RATES): number {
  return plan.split.reduce(
    (total, { model, share }) =>
      total +
      modelMonthlyCost(model, line, line.requestsPerMonth * share, plan.caching, plan.batching, rates).cost,
    0,
  );
}

/** The cache hit rates a plan's cost relies on, per model, so they can be shown to the user. */
export function assumedHitRates(line: WorkloadLine, plan: Plan, rates = STANDARD_RATES) {
  return plan.split.flatMap(({ model, share }) => {
    const requests = line.requestsPerMonth * share;
    const { hitRates } = modelMonthlyCost(model, line, requests, plan.caching, plan.batching, rates);
    return hitRates.length > 0 ? [{ model, hitRates }] : [];
  });
}
