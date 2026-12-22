export const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export type Task = (typeof TASKS)[number];

/** 1 = frontier, 2 = strong, 3 = capable. A model with no tier is not recommended for that task. */
export type Tier = 1 | 2 | 3;

export type ProviderId =
  | "anthropic"
  | "openai"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq"
  | "together";

/** USD per 1M tokens. `cacheRead` is null when no cached rate is published. */
export interface TokenPrices {
  input: number;
  output: number;
  cacheRead: number | null;
}

/** One way to buy caching: how long an entry lives and what writing it costs relative to input. */
export interface CacheOption {
  ttlMinutes: number;
  writeMultiplier: number;
}

/** Cache pricing a provider has announced but not started yet. Applies to live requests only. */
export interface UpcomingCacheChange {
  from: string;
  options: CacheOption[];
  /** True when every uncached input token is billed as a write, not only the repeated prefix. */
  writesAllUncachedInput: boolean;
}

export interface CacheRules {
  /** "automatic" is on by default (Google calls this implicit). "opt-in" needs a request setting. */
  activation: "automatic" | "opt-in";
  minPrefixTokens: number;
  /** Tokens at the end of every request that the provider never serves from cache. */
  uncachedTailTokens?: number;
  /** Rules in force on PRICES_CHECKED_ON. */
  options: CacheOption[];
  upcoming?: UpcomingCacheChange;
  /** True only where the provider documents that cached reads are also discounted in batch. */
  stacksWithBatch: boolean;
  source: string;
  /** Where the provider's docs are silent or changing and we had to choose a value. */
  assumption?: string;
}

export interface Provider {
  id: ProviderId;
  name: string;
  pricingUrl: string;
  /** Fraction off list price for asynchronous (up to 24h) processing. 0 = no discount published. */
  batchDiscount: number;
  batchSource: string;
  batchNote?: string;
}

export interface Model {
  id: string;
  name: string;
  provider: ProviderId;
  /** Legacy models can be a user's current model but are never recommended. */
  role: "flagship" | "mid" | "small" | "legacy";
  contextWindow: number;
  prices: TokenPrices;
  /** Some providers charge more for the whole request once the input passes a threshold. */
  longContext?: { aboveInputTokens: number; prices: TokenPrices };
  /** Set when the provider charges more at certain hours. `prices` then holds the off-peak rate. */
  peakPrices?: TokenPrices;
  cache: CacheRules;
  /** ISO date the provider has announced for shutdown. */
  retiresOn?: string;
  note?: string;
}

/** `null` means no published score. Units follow the source: see src/catalog/tiers.ts. */
export interface BenchmarkScores {
  testedAs: string;
  effort: "medium" | "high" | "max" | "default";
  intelligenceIndex: number | null;
  knowledgeWork: number | null;
  nonHallucination: number | null;
  automation: number | null;
  terminal: number | null;
  frontierCode: number | null;
  instructionFollowing: number | null;
}
