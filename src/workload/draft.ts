import { z } from "zod";
import { TASKS } from "@/catalog/types";
import { QUALITY_NEEDS, type WorkloadLine } from "@/engine/types";
import { MAX_LINES, workloadLineSchema } from "./schema";

/**
 * A line as typed into the form. Numbers stay as text so half-finished input is never lost.
 * Shares are percentages here (60) and fractions in the engine (0.6).
 */
const REVIEWABLE_FIELDS = [
  "modelId",
  "task",
  "quality",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "repeatedPrefixShare",
  "batchableShare",
] as const;

const draftLineSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  modelId: z.string(),
  requestsPerMonth: z.string(),
  inputTokens: z.string(),
  outputTokens: z.string(),
  task: z.enum(TASKS),
  quality: z.enum(QUALITY_NEEDS),
  repeatedPrefixShare: z.string(),
  batchableShare: z.string(),
  easyShare: z.string(),
  cacheHitRate: z.string(),
  alreadyCaching: z.boolean(),
  alreadyBatching: z.boolean(),
  /** Fields the AI intake filled in without the visitor stating them. Editing a field clears it. */
  inferred: z.array(z.enum(REVIEWABLE_FIELDS)).default([]),
});
export const draftSchema = z.array(draftLineSchema).min(1).max(MAX_LINES);

export type DraftLine = z.infer<typeof draftLineSchema>;
export type DraftField = (typeof REVIEWABLE_FIELDS)[number] | "label" | "easyShare" | "cacheHitRate";
/** Error text by line id, then field. */
export type DraftErrors = Record<string, Partial<Record<DraftField, string>>>;

export const blankLine = (id: string): DraftLine => ({
  id,
  label: "",
  modelId: "",
  requestsPerMonth: "",
  inputTokens: "",
  outputTokens: "",
  task: "chat",
  quality: "good-enough",
  repeatedPrefixShare: "0",
  batchableShare: "0",
  easyShare: "",
  cacheHitRate: "",
  alreadyCaching: false,
  alreadyBatching: false,
  inferred: [],
});

export const BLANK_DRAFT: DraftLine[] = [blankLine("line-1")];

export const isBlank = (draft: DraftLine[]) =>
  draft.length === 1 && JSON.stringify(draft[0]) === JSON.stringify(blankLine(draft[0]!.id));

/** The support bot and nightly tagging job from the brief. Token counts are example values. */
export const EXAMPLE_DRAFT: DraftLine[] = [
  {
    ...blankLine("example-1"),
    label: "Support bot",
    modelId: "gpt-4o",
    requestsPerMonth: "40,000",
    inputTokens: "3,000",
    outputTokens: "400",
    repeatedPrefixShare: "60",
  },
  {
    ...blankLine("example-2"),
    label: "Nightly ticket tagging",
    modelId: "gpt-4o",
    requestsPerMonth: "200,000",
    inputTokens: "600",
    outputTokens: "20",
    task: "classification",
    repeatedPrefixShare: "50",
    batchableShare: "100",
  },
];

/** Reads "40,000", "40k" and "1.5m". Returns NaN for anything else, which the schema rejects. */
export function parseAmount(text: string): number {
  const match = /^(\d+(?:\.\d+)?|\.\d+)\s*([km])?$/i.exec(text.replaceAll(",", "").trim());
  if (!match) return NaN;
  const scale = { k: 1_000, m: 1_000_000 }[match[2]?.toLowerCase() ?? ""] ?? 1;
  // Rounding removes float noise such as 1.1 x 1000 = 1100.0000000000002.
  return Number((Number(match[1]) * scale).toFixed(6));
}

const percent = (text: string) => parseAmount(text.replace(/%\s*$/, "")) / 100;
const optionalPercent = (text: string) => (text.trim() === "" ? undefined : percent(text));

export type ParsedDraft =
  | { ok: true; workload: WorkloadLine[] }
  | { ok: false; errors: DraftErrors };

export function parseDraft(draft: DraftLine[]): ParsedDraft {
  const workload: WorkloadLine[] = [];
  const errors: DraftErrors = {};
  for (const line of draft) {
    const result = workloadLineSchema.safeParse({
      ...line,
      requestsPerMonth: parseAmount(line.requestsPerMonth),
      inputTokens: parseAmount(line.inputTokens),
      outputTokens: parseAmount(line.outputTokens),
      repeatedPrefixShare: percent(line.repeatedPrefixShare),
      batchableShare: percent(line.batchableShare),
      easyShare: optionalPercent(line.easyShare),
      cacheHitRate: optionalPercent(line.cacheHitRate),
    });
    if (result.success) {
      workload.push(result.data);
      continue;
    }
    const lineErrors: DraftErrors[string] = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as DraftField;
      lineErrors[field] ??= issue.message;
    }
    errors[line.id] = lineErrors;
  }
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, workload };
}

/** Restores a saved draft. Anything unreadable or from an older version gives a blank form. */
export function restoreDraft(saved: string | null): DraftLine[] {
  if (saved === null) return BLANK_DRAFT;
  try {
    const result = draftSchema.safeParse(JSON.parse(saved));
    return result.success ? result.data : BLANK_DRAFT;
  } catch {
    return BLANK_DRAFT;
  }
}
