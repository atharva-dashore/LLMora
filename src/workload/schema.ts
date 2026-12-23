import { z } from "zod";
import { MODELS } from "@/catalog/models";
import { TASKS } from "@/catalog/types";
import { QUALITY_NEEDS } from "@/engine/types";

export const MAX_LINES = 10;
const MAX_REQUESTS = 10_000_000_000;

const contextWindows = new Map(MODELS.map((m) => [m.id, m.contextWindow]));

const count = (min: number, max: number) =>
  z
    .number({ error: "Enter a number, such as 40000 or 40k." })
    .int("Enter a whole number.")
    .min(min, `Enter ${min} or more.`)
    .max(max, `Enter ${max.toLocaleString("en-US")} or less.`);

const PERCENT_MESSAGE = "Enter a percentage from 0 to 100.";
const share = z.number({ error: PERCENT_MESSAGE }).min(0, PERCENT_MESSAGE).max(1, PERCENT_MESSAGE);

/** The only way a workload line reaches the engine, whoever filled it in. */
export const workloadLineSchema = z
  .object({
    id: z.string().min(1).max(100),
    label: z.string().trim().max(60, "Use 60 characters or fewer."),
    modelId: z.string().refine((id) => contextWindows.has(id), "Choose the model you use today."),
    requestsPerMonth: count(1, MAX_REQUESTS),
    inputTokens: count(1, 2_000_000),
    outputTokens: count(0, 2_000_000),
    task: z.enum(TASKS),
    quality: z.enum(QUALITY_NEEDS),
    repeatedPrefixShare: share,
    batchableShare: share,
    easyShare: share.optional(),
    cacheHitRate: share.optional(),
    alreadyCaching: z.boolean(),
    alreadyBatching: z.boolean(),
  })
  .superRefine((line, ctx) => {
    const limit = contextWindows.get(line.modelId);
    if (limit !== undefined && line.inputTokens + line.outputTokens > limit) {
      ctx.addIssue({
        code: "custom",
        path: ["inputTokens"],
        message: `This model fits ${limit.toLocaleString("en-US")} input and output tokens together.`,
      });
    }
  });
