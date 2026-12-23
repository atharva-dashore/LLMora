import { z } from "zod";
import { MODELS } from "@/catalog/models";
import { TASKS } from "@/catalog/types";
import { QUALITY_NEEDS } from "@/engine/types";
import { MAX_LINES } from "@/workload/schema";

const amount = z.number().positive();
const length = z.object({ amount, unit: z.enum(["tokens", "words", "characters"]) });
const size = z.enum(["short", "medium", "long"]);
const portion = z.enum(["none", "some", "most", "all"]);

/**
 * What the LLM may say about one workload. It reports what the text states and never does math:
 * unit conversions and estimates for missing values happen in toDraft.ts.
 */
const extractedLineSchema = z.object({
  label: z.string().max(60),
  modelId: z.enum(MODELS.map((m) => m.id)).nullable(),
  task: z.enum(TASKS),
  quality: z.enum(QUALITY_NEEDS).nullable(),
  requests: z.object({ amount, per: z.enum(["minute", "hour", "day", "week", "month", "year"]) }).nullable(),
  inputLength: length.nullable(),
  inputSize: size.nullable(),
  outputLength: length.nullable(),
  outputSize: size.nullable(),
  repeatedPercent: z.number().min(0).max(100).nullable(),
  repeatedPortion: portion.nullable(),
  canWaitPercent: z.number().min(0).max(100).nullable(),
  canWaitPortion: portion.nullable(),
  alreadyCaching: z.boolean(),
  alreadyBatching: z.boolean(),
  /** Fields the LLM worked out from context instead of reading directly. */
  guessed: z.array(z.enum(["modelId", "task", "quality", "requests"])),
});

export const extractionSchema = z.object({
  workloads: z.array(extractedLineSchema).max(MAX_LINES),
});

export type ExtractedLine = z.infer<typeof extractedLineSchema>;
export type Extraction = z.infer<typeof extractionSchema>;

/** Provider JSON modes reject range keywords, so those limits are only enforced in our own check. */
const UNSUPPORTED_KEYWORDS = new Set([
  "$schema", "minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "maxLength", "maxItems",
]);

function withoutUnsupported(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(withoutUnsupported);
  if (typeof node !== "object" || node === null) return node;
  return Object.fromEntries(
    Object.entries(node)
      .filter(([key]) => !UNSUPPORTED_KEYWORDS.has(key))
      .map(([key, value]) => [key, withoutUnsupported(value)]),
  );
}

export const extractionJsonSchema = withoutUnsupported(z.toJSONSchema(extractionSchema));

/** Returns null for anything that is not exactly the shape we asked for. */
export function parseExtraction(reply: string): Extraction | null {
  try {
    const result = extractionSchema.safeParse(JSON.parse(reply));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
