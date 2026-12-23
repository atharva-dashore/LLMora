import { describe, expect, it } from "vitest";
import { extractionJsonSchema, parseExtraction, type ExtractedLine } from "@/intake/extraction";
import { numbersIn, toDraft } from "@/intake/toDraft";
import { parseDraft } from "@/workload/draft";

const DESCRIPTION =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

const bot: ExtractedLine = {
  label: "Support bot",
  modelId: "gpt-4o",
  task: "chat",
  quality: null,
  requests: { amount: 40_000, per: "month" },
  inputLength: null,
  inputSize: "long",
  outputLength: null,
  outputSize: null,
  repeatedPercent: null,
  repeatedPortion: "most",
  canWaitPercent: null,
  canWaitPortion: "none",
  alreadyCaching: false,
  alreadyBatching: false,
  guessed: ["modelId"],
};
const reply = (change: object = {}) => JSON.stringify({ workloads: [{ ...bot, ...change }] });
const draftOf = (change: Partial<ExtractedLine>, text = DESCRIPTION) =>
  toDraft({ workloads: [{ ...bot, ...change }] }, text)[0]!;

describe("validating LLM output", () => {
  it("accepts a reply in the agreed shape", () => {
    expect(parseExtraction(reply())?.workloads[0]).toEqual(bot);
  });

  it("rejects replies that are not JSON, are cut off or have the wrong shape", () => {
    for (const bad of ["", "Sure! Here you go:", reply().slice(0, -5), "[]", "null", '{"workloads":{}}']) {
      expect(parseExtraction(bad), bad).toBeNull();
    }
  });

  it("rejects invented models, unknown tasks and impossible numbers", () => {
    expect(parseExtraction(reply({ modelId: "gpt-9-ultra" }))).toBeNull();
    expect(parseExtraction(reply({ task: "poetry" }))).toBeNull();
    expect(parseExtraction(reply({ requests: { amount: -5, per: "month" } }))).toBeNull();
    expect(parseExtraction(reply({ requests: { amount: "40k", per: "month" } }))).toBeNull();
    expect(parseExtraction(reply({ repeatedPercent: 140 }))).toBeNull();
    expect(parseExtraction(JSON.stringify({ workloads: Array(11).fill(bot) }))).toBeNull();
  });

  it("sends providers a strict schema without keywords they reject", () => {
    const text = JSON.stringify(extractionJsonSchema);
    expect(text).toContain('"additionalProperties":false');
    expect(text).not.toMatch(/"(minimum|maximum|exclusiveMinimum|maxLength|maxItems|\$schema)":/);
  });
});

describe("turning the reply into form fields", () => {
  it("marks everything the visitor did not state", () => {
    const line = draftOf({});
    expect(line).toMatchObject({ requestsPerMonth: "40,000", inputTokens: "4,000", outputTokens: "300", repeatedPrefixShare: "70" });
    expect([...line.inferred].sort()).toEqual(
      ["batchableShare", "inputTokens", "modelId", "outputTokens", "quality", "repeatedPrefixShare"],
    );
  });

  it("does the monthly math in code", () => {
    const nightly = draftOf({ requests: { amount: 200_000, per: "day" }, guessed: ["requests"] });
    expect(nightly.requestsPerMonth).toBe("6,000,000");
    expect(nightly.inferred).toContain("requestsPerMonth");
  });

  it("marks a number as guessed when it is not in the description, even if the LLM says otherwise", () => {
    expect(draftOf({ requests: { amount: 50_000, per: "month" } }).inferred).toContain("requestsPerMonth");
    expect(draftOf({ requests: { amount: 40_000, per: "month" } }).inferred).not.toContain("requestsPerMonth");
  });

  it("keeps stated values unmarked and converts words to tokens as an estimate", () => {
    const text = "GPT-4o, 1.5 million calls a month, 2,000 input tokens, replies of 90 words, 25% repeats";
    const line = draftOf(
      {
        requests: { amount: 1_500_000, per: "month" }, guessed: [], quality: "cheapest",
        inputLength: { amount: 2_000, unit: "tokens" }, outputLength: { amount: 90, unit: "words" }, repeatedPercent: 25,
      },
      text,
    );
    expect(line).toMatchObject({ requestsPerMonth: "1,500,000", inputTokens: "2,000", outputTokens: "120", repeatedPrefixShare: "25" });
    expect(line.inferred).toEqual(["outputTokens", "batchableShare"]);
  });

  it("leaves an unknown model or volume empty, so nothing can be calculated until it is filled in", () => {
    const line = draftOf({ modelId: null, requests: null });
    const result = parseDraft([line]);
    expect(line).toMatchObject({ modelId: "", requestsPerMonth: "" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.errors[line.id]!).sort()).toEqual(["modelId", "requestsPerMonth"]);
  });

  it("reads numbers the way people write them, but not digits inside model names", () => {
    expect([...numbersIn("GPT-4o, 40k chats, 1.5 million calls, 2,000 tokens in 30 minutes, 2 lakh")]).toEqual([40_000, 1_500_000, 2_000, 30, 200_000]);
  });
});
