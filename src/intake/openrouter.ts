import { z } from "zod";
import { extractionJsonSchema } from "./extraction";
import { INTAKE_PROMPT } from "./prompt";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
/** Tried in order: the next model is used only if the one before is unavailable. */
const DEFAULT_MODELS = ["anthropic/claude-haiku-5.5", "z-ai/glm-5.3-flash"];
const MAX_OUTPUT_TOKENS = 3_000;
const TIMEOUT_MS = 20_000;
/** USD per 1M tokens. OpenRouter refuses any provider above this, so our cost estimate can't be beaten. */
const MAX_PRICE = { prompt: 0.2, completion: 1 };

export function buildRequest(description: string, models = DEFAULT_MODELS) {
  return {
    models,
    messages: [
      { role: "system", content: INTAKE_PROMPT },
      { role: "user", content: description },
    ],
    max_tokens: MAX_OUTPUT_TOKENS,
    reasoning: { effort: "low" },
    response_format: {
      type: "json_schema",
      json_schema: { name: "workloads", strict: true, schema: extractionJsonSchema },
    },
    provider: {
      // Only providers that keep no prompts, don't train on them, and support everything we ask for.
      // Some hosts still count as zero-retention but may keep text for safety review. No default model has one.
      zdr: true,
      data_collection: "deny",
      require_parameters: true,
      max_price: MAX_PRICE,
    },
  };
}

/** The most one call can cost. A token is at least one byte, so the request size bounds the input. */
export function worstCaseUsd(description: string, models?: string[]): number {
  const inputTokens = new TextEncoder().encode(JSON.stringify(buildRequest(description, models))).length;
  return (inputTokens * MAX_PRICE.prompt + MAX_OUTPUT_TOKENS * MAX_PRICE.completion) / 1_000_000;
}

const replySchema = z.object({
  choices: z
    .array(z.object({ finish_reason: z.string().nullish(), message: z.object({ content: z.string() }) }))
    .min(1),
});

/** Returns the model's raw text. Throws on a timeout, an API error or a reply that was cut off. */
export async function askModel(description: string, apiKey: string, models?: string[], fetcher = fetch): Promise<string> {
  const response = await fetcher(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(buildRequest(description, models)),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`OpenRouter returned ${response.status}`);
  // Errors during generation arrive with status 200 and no usable message, so the shape is checked too.
  const choice = replySchema.parse(await response.json()).choices[0]!;
  if (choice.finish_reason !== "stop") throw new Error(`Reply ended early: ${choice.finish_reason}`);
  return choice.message.content;
}
