import type { Provider, ProviderId } from "./types";

/** The day every price in this folder was read from the provider's own page. */
export const PRICES_CHECKED_ON = "2026-12-22";

export const PROVIDERS: Record<ProviderId, Provider> = {
  anthropic: {
    id: "anthropic",
    name: "Anthropic",
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    batchDiscount: 0.5,
    batchSource: "https://platform.claude.com/docs/en/about-claude/pricing#batch-processing",
  },
  openai: {
    id: "openai",
    name: "OpenAI",
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
    batchDiscount: 0.5,
    batchSource: "https://developers.openai.com/api/docs/guides/batch",
  },
  google: {
    id: "google",
    name: "Google",
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    batchDiscount: 0.5,
    batchSource: "https://ai.google.dev/gemini-api/docs/batch-api",
  },
  mistral: {
    id: "mistral",
    name: "Mistral",
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
    batchDiscount: 0.5,
    batchSource: "https://docs.mistral.ai/inference/batch-processing",
  },
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    batchDiscount: 0,
    batchSource: "https://api-docs.deepseek.com/quick_start/pricing",
    batchNote: "No batch price is published. Off-peak hours are half price instead.",
  },
  groq: {
    id: "groq",
    name: "Groq (open-weight)",
    pricingUrl: "https://console.groq.com/docs/models",
    batchDiscount: 0.5,
    batchSource: "https://console.groq.com/docs/batch",
  },
  together: {
    id: "together",
    name: "Together AI (open-weight)",
    pricingUrl: "https://docs.together.ai/docs/serverless/models",
    batchDiscount: 0,
    batchSource: "https://docs.together.ai/docs/batch-inference",
    batchNote: "Batch runs at standard rates except for two audio models.",
  },
};
