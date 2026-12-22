import type { CacheRules, Model, TokenPrices } from "./types";

const usd = (input: number, output: number, cacheRead: number | null): TokenPrices => ({
  input,
  output,
  cacheRead,
});

/** DeepSeek's peak hours: weekdays 01:00-04:00 and 06:00-10:00 UTC, so at most 35 of 168 hours a week. */
export const DEEPSEEK_PEAK_SHARE = 35 / 168;

const anthropicCache = (minPrefixTokens: number): CacheRules => ({
  activation: "opt-in",
  minPrefixTokens,
  options: [
    { ttlMinutes: 5, writeMultiplier: 1.25 },
    { ttlMinutes: 60, writeMultiplier: 2 },
  ],
  stacksWithBatch: true,
  source: "https://platform.claude.com/docs/en/build-with-claude/prompt-caching",
});

const openaiCache: CacheRules = {
  activation: "automatic",
  minPrefixTokens: 1024,
  options: [
    { ttlMinutes: 30, writeMultiplier: 1.25 },
    { ttlMinutes: 12 * 60, writeMultiplier: 2.5 },
  ],
  stacksWithBatch: true,
  source: "https://developers.openai.com/api/docs/guides/prompt-caching",
};

const openaiLegacyCache: CacheRules = {
  activation: "automatic",
  minPrefixTokens: 1024,
  options: [{ ttlMinutes: 5, writeMultiplier: 1 }],
  stacksWithBatch: false,
  source: "https://developers.openai.com/api/docs/guides/prompt-caching",
  assumption: "OpenAI says 5 to 10 minutes and a model-dependent minimum; we use 5 minutes and 1,024 tokens.",
};

/** Gemini 4 has implicit caching only; Google does not offer explicit caches on these models. */
const gemini4Cache: CacheRules = {
  activation: "automatic",
  minPrefixTokens: 4096,
  uncachedTailTokens: 2050,
  options: [{ ttlMinutes: 5, writeMultiplier: 1 }],
  upcoming: {
    from: "2027-01-12",
    options: [{ ttlMinutes: 5, writeMultiplier: 1.25 }],
    writesAllUncachedInput: true,
  },
  stacksWithBatch: true,
  source: "https://ai.google.dev/gemini-api/docs/caching",
  assumption:
    "Until 2027-01-12 Google promises no cache lifetime for Gemini 4 (best effort, up to 24 hours); we use 5 minutes. From that date we bill all uncached input at the 1.25x write rate, which is the default unless a request turns writes off.",
};

const gemini3Cache: CacheRules = {
  activation: "automatic",
  minPrefixTokens: 4096,
  options: [{ ttlMinutes: 5, writeMultiplier: 1 }],
  stacksWithBatch: true,
  source: "https://ai.google.dev/gemini-api/docs/caching",
  assumption:
    "For Gemini 3.5 Flash-Lite we model implicit caching only, with a 5-minute lifetime because Google promises none. Explicit caching is also available but adds a storage fee of $1.00 per 1M tokens per hour, which the engine does not model.",
};

const mistralCache: CacheRules = {
  activation: "opt-in",
  minPrefixTokens: 64,
  options: [{ ttlMinutes: 5, writeMultiplier: 1 }],
  stacksWithBatch: false,
  source: "https://docs.mistral.ai/inference/conversations/advanced/prompt-caching",
  assumption: "Mistral does not publish a cache lifetime; we use 5 minutes.",
};

const deepseekCache: CacheRules = {
  activation: "automatic",
  minPrefixTokens: 1024,
  options: [{ ttlMinutes: 120, writeMultiplier: 1 }],
  stacksWithBatch: false,
  source: "https://api-docs.deepseek.com/guides/kv_cache",
  assumption: "DeepSeek says entries last a few hours to a few days and gives no minimum; we use 2 hours and 1,024 tokens.",
};

const groqCache: CacheRules = {
  activation: "automatic",
  minPrefixTokens: 1024,
  options: [{ ttlMinutes: 120, writeMultiplier: 1 }],
  stacksWithBatch: false,
  source: "https://console.groq.com/docs/prompt-caching",
  assumption: "Groq gives a minimum of 128 to 1,024 tokens depending on the model; we use 1,024.",
};

const togetherCache: CacheRules = {
  activation: "automatic",
  minPrefixTokens: 1024,
  options: [{ ttlMinutes: 60, writeMultiplier: 1 }],
  stacksWithBatch: false,
  source: "https://docs.together.ai/docs/prompt-caching",
  assumption: "Together says the minimum varies by model; we use 1,024 tokens.",
};

const OPENAI_LONG = 272_000;

export const MODELS: Model[] = [
  // Anthropic
  { id: "claude-fable-5-2", name: "Claude Fable 5.2", provider: "anthropic", role: "flagship", contextWindow: 1_000_000, prices: usd(8, 40, 0.2), cache: anthropicCache(512) },
  { id: "claude-opus-5-6", name: "Claude Opus 5.6", provider: "anthropic", role: "flagship", contextWindow: 1_000_000, prices: usd(4, 20, 0.2), cache: anthropicCache(512) },
  { id: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", provider: "anthropic", role: "mid", contextWindow: 1_000_000, prices: usd(2, 10, 0.1), cache: anthropicCache(512) },
  {
    id: "claude-haiku-5-5", name: "Claude Haiku 5.5", provider: "anthropic", role: "small", contextWindow: 1_000_000, prices: usd(0.1, 0.5, 0.01),
    longContext: { aboveInputTokens: 100_000, prices: usd(0.5, 2.5, 0.05) }, cache: anthropicCache(512),
  },
  { id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6", provider: "anthropic", role: "legacy", contextWindow: 1_000_000, prices: usd(3, 15, 0.3), cache: anthropicCache(1024) },
  { id: "claude-haiku-4-5", name: "Claude Haiku 4.5", provider: "anthropic", role: "legacy", contextWindow: 200_000, prices: usd(1, 5, 0.1), cache: anthropicCache(4096) },

  // OpenAI
  {
    id: "gpt-6-3-astra", name: "GPT-6.3 Astra", provider: "openai", role: "flagship", contextWindow: 1_050_000, prices: usd(8, 40, 0.4),
    longContext: { aboveInputTokens: OPENAI_LONG, prices: usd(16, 60, 0.8) }, cache: openaiCache,
  },
  {
    id: "gpt-6-2-sol", name: "GPT-6.2 Sol", provider: "openai", role: "mid", contextWindow: 1_050_000, prices: usd(2, 10, 0.1),
    longContext: { aboveInputTokens: OPENAI_LONG, prices: usd(4, 15, 0.2) }, cache: openaiCache,
  },
  {
    id: "gpt-6-1-terra", name: "GPT-6.1 Terra", provider: "openai", role: "mid", contextWindow: 1_050_000, prices: usd(1, 5, 0.05),
    longContext: { aboveInputTokens: OPENAI_LONG, prices: usd(2, 7.5, 0.1) }, cache: openaiCache,
  },
  {
    id: "gpt-6-luna", name: "GPT-6 Luna", provider: "openai", role: "small", contextWindow: 1_050_000, prices: usd(0.1, 0.5, 0.01),
    longContext: { aboveInputTokens: OPENAI_LONG, prices: usd(0.2, 0.75, 0.02) }, cache: openaiCache,
  },
  { id: "gpt-4o", name: "GPT-4o", provider: "openai", role: "legacy", contextWindow: 128_000, prices: usd(2.5, 10, 1.25), cache: openaiLegacyCache, retiresOn: "2027-01-14" },
  { id: "gpt-4o-mini", name: "GPT-4o mini", provider: "openai", role: "legacy", contextWindow: 128_000, prices: usd(0.15, 0.6, 0.075), cache: openaiLegacyCache, retiresOn: "2027-01-14" },
  { id: "gpt-4-1", name: "GPT-4.1", provider: "openai", role: "legacy", contextWindow: 1_047_576, prices: usd(2, 8, 0.5), cache: openaiLegacyCache, retiresOn: "2027-01-14" },

  // Google
  { id: "gemini-4-carbon", name: "Gemini Carbon", provider: "google", role: "flagship", contextWindow: 1_000_000, prices: usd(4, 20, 0.2), cache: gemini4Cache },
  { id: "gemini-4-neon", name: "Gemini Neon", provider: "google", role: "mid", contextWindow: 1_000_000, prices: usd(3, 15, 0.15), cache: gemini4Cache },
  { id: "gemini-helium", name: "Gemini Helium", provider: "google", role: "mid", contextWindow: 1_000_000, prices: usd(1.5, 7.5, 0.075), cache: gemini4Cache },
  { id: "gemini-4-hydrogen", name: "Gemini Hydrogen", provider: "google", role: "mid", contextWindow: 1_000_000, prices: usd(1.5, 7.5, 0.075), cache: gemini4Cache },
  { id: "gemini-3-5-flash-lite", name: "Gemini 3.5 Flash-Lite", provider: "google", role: "small", contextWindow: 1_000_000, prices: usd(0.3, 2.5, 0.03), cache: gemini3Cache },

  // Mistral
  { id: "mistral-large-4", name: "Mistral Large 4", provider: "mistral", role: "flagship", contextWindow: 1_000_000, prices: usd(0.7, 2.1, 0.07), cache: mistralCache },
  { id: "mistral-5-flash", name: "Mistral 5 Flash", provider: "mistral", role: "mid", contextWindow: 1_000_000, prices: usd(0.21, 0.6, 0.025), cache: mistralCache },
  { id: "mistral-5-nano", name: "Mistral 5 Nano", provider: "mistral", role: "small", contextWindow: 1_000_000, prices: usd(0.105, 0.3, 0.0125), cache: mistralCache },

  // DeepSeek sells two models, so there is no separate mid-tier entry.
  { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", provider: "deepseek", role: "flagship", contextWindow: 1_000_000, prices: usd(0.66, 1.98, 0.022), peakPrices: usd(1.32, 3.96, 0.044), cache: deepseekCache },
  { id: "deepseek-v4-1-flash", name: "DeepSeek V4.1 Flash", provider: "deepseek", role: "small", contextWindow: 1_000_000, prices: usd(0.15, 0.6, 0.003), peakPrices: usd(0.3, 1.2, 0.006), cache: deepseekCache },

  // Open-weight models on hosted providers
  { id: "kimi-k3-1-pro", name: "Kimi K3.1 Pro", provider: "together", role: "flagship", contextWindow: 1_048_576, prices: usd(2, 10, 0.2), cache: togetherCache },
  { id: "glm-5-3-flash", name: "GLM-5.3 Flash", provider: "together", role: "small", contextWindow: 1_048_575, prices: usd(0.15, 0.5, 0.03), cache: togetherCache },
  { id: "gpt-oss-120b", name: "GPT-OSS 120B", provider: "groq", role: "mid", contextWindow: 131_072, prices: usd(0.33, 0.71, 0.17), cache: groqCache },
  { id: "gpt-oss-20b", name: "GPT-OSS 20B", provider: "groq", role: "small", contextWindow: 131_072, prices: usd(0.17, 0.36, 0.09), cache: groqCache },
];

const byId = new Map(MODELS.map((model) => [model.id, model]));

export function getModel(id: string): Model {
  const model = byId.get(id);
  if (!model) throw new Error(`Unknown model id: ${id}`);
  return model;
}
