import { getModel } from "@/catalog/models";
import type { Task } from "@/catalog/types";
import { blankLine, type DraftLine } from "@/workload/draft";
import type { ExtractedLine, Extraction } from "./extraction";

type Reviewable = DraftLine["inferred"][number];

/**
 * Turns the LLM's reading of a description into form fields. All arithmetic and every estimate
 * is here, in plain code. A value the visitor did not state is listed in `inferred`.
 */

/** Our estimates for prompts and replies described only as short, medium or long. */
const INPUT_TOKENS = { short: 500, medium: 1_500, long: 4_000 };
const OUTPUT_TOKENS = { short: 50, medium: 300, long: 1_000 };

/** Our estimates when the description says nothing about length: [input, output] tokens. */
const TYPICAL_TOKENS: Record<Task, [number, number]> = {
  chat: [1_500, 300],
  classification: [500, 20],
  summarisation: [3_000, 300],
  code: [3_000, 800],
  rag: [4_000, 400],
  agentic: [8_000, 800],
};

const PORTION_PERCENT = { none: 0, some: 30, most: 70, all: 100 };

/** A 30-day month, the same as the cost engine uses. */
const PER_MONTH = { minute: 43_200, hour: 720, day: 30, week: 30 / 7, month: 1, year: 1 / 12 };
/** Common rules of thumb for English text. */
const TOKENS_PER_UNIT = { tokens: 1, words: 4 / 3, characters: 1 / 4 };

const NUMBER_WORDS: Record<string, number> = {
  k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, million: 1e6, b: 1e9, bn: 1e9, billion: 1e9, lakh: 1e5, crore: 1e7,
};

/** Every number written in the text, so we can check that the LLM did not make one up. */
export function numbersIn(text: string): Set<number> {
  const pattern = /(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|mn|million|m|bn|billion|b|lakh|crore)?(?![a-z])/gi;
  const found = new Set<number>();
  for (const [, digits, word] of text.matchAll(pattern)) {
    const value = Number(digits!.replaceAll(",", ""));
    found.add(Number((value * (NUMBER_WORDS[word?.toLowerCase() ?? ""] ?? 1)).toFixed(6)));
  }
  return found;
}

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9.]/g, "");

const show = (value: number) => Math.max(1, Math.round(value)).toLocaleString("en-US");

export function toDraft(extraction: Extraction, description: string): DraftLine[] {
  const stated = numbersIn(description);
  const text = plain(description);
  return extraction.workloads.map((line, index) => toDraftLine(line, `intake-${index + 1}`, stated, text));
}

function toDraftLine(line: ExtractedLine, id: string, stated: Set<number>, text: string): DraftLine {
  const inferred = new Set<Reviewable>();
  const guessed = new Set<string>(line.guessed);
  // A number that is not in the description is a guess, whatever the LLM says about it.
  const check = (field: Reviewable, value: number) => {
    if (!stated.has(value)) inferred.add(field);
  };

  if (line.modelId === null || guessed.has("modelId") || !text.includes(plain(getModel(line.modelId).name))) {
    inferred.add("modelId");
  }
  if (guessed.has("task")) inferred.add("task");
  if (line.quality === null || guessed.has("quality")) inferred.add("quality");

  // An unknown volume stays empty. Inventing one would invent the whole bill.
  let requestsPerMonth = "";
  if (line.requests === null || guessed.has("requests")) inferred.add("requestsPerMonth");
  if (line.requests !== null) {
    requestsPerMonth = show(line.requests.amount * PER_MONTH[line.requests.per]);
    check("requestsPerMonth", line.requests.amount);
  }

  const tokens = (
    field: "inputTokens" | "outputTokens",
    length: ExtractedLine["inputLength"],
    sizeEstimate: number | null,
    typical: number,
  ) => {
    if (length === null) {
      inferred.add(field);
      return show(sizeEstimate ?? typical);
    }
    if (length.unit !== "tokens") inferred.add(field);
    check(field, length.amount);
    return show(length.amount * TOKENS_PER_UNIT[length.unit]);
  };

  const percent = (
    field: "repeatedPrefixShare" | "batchableShare",
    exact: number | null,
    portion: ExtractedLine["repeatedPortion"],
  ) => {
    if (exact === null) {
      inferred.add(field);
      return String(portion === null ? 0 : PORTION_PERCENT[portion]);
    }
    check(field, exact);
    return String(exact);
  };

  const [typicalInput, typicalOutput] = TYPICAL_TOKENS[line.task];
  return {
    ...blankLine(id),
    label: line.label.trim(),
    modelId: line.modelId ?? "",
    task: line.task,
    quality: line.quality ?? "good-enough",
    requestsPerMonth,
    inputTokens: tokens("inputTokens", line.inputLength, line.inputSize && INPUT_TOKENS[line.inputSize], typicalInput),
    outputTokens: tokens("outputTokens", line.outputLength, line.outputSize && OUTPUT_TOKENS[line.outputSize], typicalOutput),
    repeatedPrefixShare: percent("repeatedPrefixShare", line.repeatedPercent, line.repeatedPortion),
    batchableShare: percent("batchableShare", line.canWaitPercent, line.canWaitPortion),
    alreadyCaching: line.alreadyCaching,
    alreadyBatching: line.alreadyBatching,
    inferred: [...inferred],
  };
}
