import { BENCHMARKS } from "../src/catalog/benchmarks";
import { DEEPSEEK_PEAK_SHARE, MODELS } from "../src/catalog/models";
import { PRICES_CHECKED_ON, PROVIDERS } from "../src/catalog/providers";
import {
  FRONTIER_MIN_INDEX,
  getTier,
  MIN_IFBENCH_FOR_CLASSIFICATION,
  MIN_NON_HALLUCINATION,
  TASK_RULES,
} from "../src/catalog/tiers";
import { TASKS, type CacheOption, type Model, type Task, type TokenPrices } from "../src/catalog/types";

const GENERATED = "<!-- Generated from src/catalog by `npm run docs:generate`. Edit the data, not this file. -->";
const usd = (value: number) => `$${Number(value.toFixed(4))}`;
const checked = `checked ${PRICES_CHECKED_ON}`;

function modelPricing(model: Model): string[] {
  const { pricingUrl } = PROVIDERS[model.provider];
  const label = model.peakPrices ? `${model.name} (off-peak)` : model.name;
  const line = (name: string, input: number, output: number) =>
    `- ${name}: input ${usd(input)} / output ${usd(output)} per 1M tokens — ${pricingUrl} — ${checked}`;
  const cacheRows = (name: string, prices: TokenPrices, options: CacheOption[], when = "") =>
    prices.cacheRead === null
      ? []
      : options.map(({ ttlMinutes, writeMultiplier }) => {
          const lifetime = ttlMinutes >= 60 ? `${ttlMinutes / 60}-hour` : `${ttlMinutes}-minute`;
          return `- Prompt caching${when}: write ${usd(prices.input * writeMultiplier)} / read ${usd(prices.cacheRead!)} per 1M tokens (${name}, ${lifetime} lifetime) — ${pricingUrl} — ${checked}`;
        });
  const rows = [line(label, model.prices.input, model.prices.output)];
  if (model.longContext) {
    const { aboveInputTokens, prices } = model.longContext;
    rows.push(line(`${model.name} (requests over ${aboveInputTokens.toLocaleString("en-US")} input tokens)`, prices.input, prices.output));
  }
  rows.push(...cacheRows(label, model.prices, model.cache.options));
  if (model.cache.upcoming) {
    const { from, options } = model.cache.upcoming;
    rows.push(...cacheRows(label, model.prices, options, ` from ${from} (announced)`));
  }
  if (model.peakPrices) {
    const name = `${model.name} (peak)`;
    rows.push(line(name, model.peakPrices.input, model.peakPrices.output));
    rows.push(...cacheRows(name, model.peakPrices, model.cache.options));
  }
  return rows;
}

export function pricingSourcesDoc(): string {
  const sections = Object.values(PROVIDERS).map((provider) => {
    const models = MODELS.filter((m) => m.provider === provider.id);
    const assumptions = [...new Set(models.flatMap((m) => m.cache.assumption ?? []))];
    const cacheSources = [...new Set(models.map((m) => m.cache.source))];
    const batch = provider.batchDiscount
      ? `${provider.batchDiscount * 100}% off input and output`
      : (provider.batchNote ?? "no discount published");
    const retiring = models.filter((m) => m.retiresOn);
    return [
      `## ${provider.name}`,
      ...models.flatMap(modelPricing),
      `- Batch: ${batch} — ${provider.batchSource} — ${checked}`,
      ...cacheSources.map((url) => `- Caching rules (minimum length, lifetime): ${url} — ${checked}`),
      ...assumptions.map((text) => `- Our assumption: ${text}`),
      ...retiring.map((m) => `- ${m.name} shuts down on ${m.retiresOn}: https://developers.openai.com/api/docs/deprecations — ${checked}`),
    ].join("\n");
  });
  const peak = (DEEPSEEK_PEAK_SHARE * 100).toFixed(1);
  return [
    "# Pricing sources",
    GENERATED,
    `Every price the engine uses, in USD, read from the provider's own page on ${PRICES_CHECKED_ON}. A "write" price equal to the input price means the provider adds no charge for writing to the cache.`,
    ...sections,
    `## How DeepSeek prices are used\nDeepSeek charges double during peak hours: weekdays 01:00-04:00 and 06:00-10:00 UTC, except Chinese public holidays. That is at most ${peak}% of the week. The engine uses the published off-peak rate for the main figures. Whenever DeepSeek is involved, it also shows a second set of figures with all DeepSeek traffic at the peak rate. The two rates are never averaged.`,
    [
      "## How Gemini caching works",
      `Read from https://ai.google.dev/gemini-api/docs/caching and the pricing page, ${checked}.`,
      "",
      "| | Implicit caching | Explicit caching |",
      "|---|---|---|",
      "| Models in our catalog | Gemini 4 (Carbon, Neon, Helium, Hydrogen) and Gemini 3.5 Flash-Lite | Gemini 3.5 Flash-Lite only. Gemini 4 does not support it |",
      "| Setup | On by default | You create a cache object and choose its lifetime |",
      "| Storage fee | None | $1.00 per 1M tokens per hour |",
      "| In the engine | Yes | No |",
      "",
      "**Gemini 4 until 2027-01-11:** cache writes cost nothing extra, cached reads are 95% off, and Google promises no cache lifetime.",
      "",
      "**Gemini 4 from 2027-01-12:** live cache writes cost 1.25x the input price and entries last at least 5 minutes by default. Reads stay 95% off. A request can turn writes off. Batch jobs keep free writes \"for now\".",
      "",
      "The engine picks the rules from the report date and shows the announced ones as a separate scenario until they start. Gemini 4 also bills the last 2,050 tokens of every request at the full input price.",
      "",
      "Google's pages differ on cached reads in batch. The batch guide says the standard cached rate applies, while the pricing page lists a cached rate at half that. We follow the pricing page because it gives a price per model.",
    ].join("\n"),
    "## Llama\nThe brief suggests Llama on Groq or Together as an example. On the check date Groq listed Llama as \"Contact Sales\" and Together's serverless price list did not include it, so there was no official per-token price to cite. We use other open-weight models hosted by the same two providers.",
  ].join("\n\n") + "\n";
}

/** The scores just above and below each cut-off, so readers can see how close the calls are. */
function cutoffRows(task: Task): string[] {
  const { score, thresholds } = TASK_RULES[task];
  const scored = MODELS.flatMap((m) => {
    const s = BENCHMARKS[m.id];
    const value = s ? score(s) : null;
    return m.role === "legacy" || value === null ? [] : [{ name: m.name, value }];
  }).sort((a, b) => b.value - a.value);
  const show = (entry?: { name: string; value: number }) =>
    entry ? `${entry.name} (${Number(entry.value.toFixed(3))})` : "none";
  return thresholds.map((minimum, i) => {
    const above = scored.filter((x) => x.value >= minimum).at(-1);
    return `| ${task} | ${i + 1} | ${minimum} | ${show(above)} | ${show(scored.find((x) => x.value < minimum))} |`;
  });
}

export function modelTiersDoc(): string {
  const AA = "https://artificialanalysis.ai";
  const current = MODELS.filter((m) => m.role !== "legacy");
  const cell = (value: number | null | undefined) => (value === null || value === undefined ? "n/a" : String(value));
  const tierRows = current.map((m) => `| ${m.name} | ${TASKS.map((t) => getTier(m.id, t) ?? "-").join(" | ")} |`);
  const scoreRows = current.map((m) => {
    const s = BENCHMARKS[m.id];
    return `| ${m.name} | ${s?.effort} | ${[s?.intelligenceIndex, s?.knowledgeWork, s?.nonHallucination, s?.automation, s?.terminal, s?.frontierCode, s?.instructionFollowing].map(cell).join(" | ")} |`;
  });
  const ruleRows = TASKS.map((t) => `| ${t} | ${TASK_RULES[t].metric} | ${TASK_RULES[t].thresholds.join(" | ")} |`);
  return [
    "# Model tiers",
    GENERATED,
    "Tier 1 = frontier, 2 = strong, 3 = capable, - = not recommended for that task. \"Must stay frontier\" allows tier 1, \"good enough is fine\" allows tiers 1-2, and \"cheapest that works\" allows tiers 1-3.",
    `## Tiers per task\n\n| Model | ${TASKS.join(" | ")} |\n|---|${TASKS.map(() => "---").join("|")}|\n${tierRows.join("\n")}`,
    `## How a tier is decided\nTiers are calculated from published scores in \`src/catalog/tiers.ts\`. Nobody sets them by hand.\n\n| Task | Score used | Tier 1 from | Tier 2 from | Tier 3 from |\n|---|---|---|---|---|\n${ruleRows.join("\n")}`,
    [
      "Then these adjustments apply, in order:",
      "1. If only high or max effort scores are published, the model drops one tier. Other models are compared at medium effort, so this avoids flattering it.",
      `2. Tier 1 also needs an overall Intelligence Index of at least ${FRONTIER_MIN_INDEX}.`,
      `3. For summarisation and RAG, a non-hallucination rate below ${MIN_NON_HALLUCINATION} drops one tier.`,
      `4. An IFBench score of at least ${MIN_IFBENCH_FOR_CLASSIFICATION} is enough for tier 3 classification.`,
    ].join("\n"),
    `## Scores behind the tiers\nAll scores are from Artificial Analysis, read on ${PRICES_CHECKED_ON}: ${AA}/leaderboards/models\n\n| Model | Effort tested | Intelligence Index | AA-Briefcase | Non-hallucination | AutomationBench-AA | Terminal-Bench 4.1 | FrontierCode 2.0 | IFBench |\n|---|---|---|---|---|---|---|---|---|\n${scoreRows.join("\n")}`,
    [
      "Benchmark pages:",
      `- Intelligence Index: ${AA}/evaluations/artificial-analysis-intelligence-index`,
      `- AA-Briefcase (business knowledge work and writing): ${AA}/evaluations/aa-briefcase`,
      `- AA-Omniscience (non-hallucination): ${AA}/evaluations/omniscience`,
      `- AutomationBench-AA (tool use): ${AA}/evaluations/automationbench-aa`,
      `- Terminal-Bench 4.1 (agentic coding): ${AA}/evaluations/terminalbench-4-1`,
      `- FrontierCode 2.0 (coding): ${AA}/evaluations/frontiercode-2-0`,
      `- IFBench (instruction following): ${AA}/evaluations/ifbench`,
    ].join("\n"),
    [
      "## Why these cut-offs",
      "The cut-offs are our judgment. We looked for gaps in the scores that separate groups of models, then checked that each group made sense for the task.",
      "",
      "- **Tier 1** marks the group that scores with the leading models. The extra Intelligence Index rule stops one strong score from making a model \"frontier\".",
      "- **Tier 2** marks models clearly behind that group but well ahead of the weakest ones.",
      "- **Tier 3** marks the lowest score we would suggest testing at all. Below it, a model is not recommended.",
      "- **Classification has lower cut-offs** because picking a label is easier than writing a good answer.",
      "- **Code and agentic work average two benchmarks**, so one unusual result matters less.",
      "- **RAG and summarisation add a non-hallucination check**, because invented facts do the most harm there.",
      "",
      "This table shows the closest raw score on each side of a cut-off, before the adjustments above. Where the two are close, the tier is a close call.",
      "",
      `| Task | Tier | Cut-off | Lowest score that passes | Highest score that misses |\n|---|---|---|---|---|\n${TASKS.flatMap(cutoffRows).join("\n")}`,
    ].join("\n"),
    [
      "## Limitations",
      "**Benchmark scores are evidence, not proof that a model suits a specific task.** A tier is a shortlist to test on your own prompts.",
      "",
      "- **No benchmark here measures chat, summarisation, RAG or classification directly.** AA-Briefcase, a business knowledge-work test, stands in for all four.",
      "- **Effort levels differ.** Some models were only published at high or max effort. Dropping them one tier is a rough correction, not a measured one. Running them at lower effort could give weaker results than their tier suggests.",
      "- **Close calls can flip.** A small score change could move a model near a cut-off by one tier.",
      "- **One source.** Using one benchmarker keeps scores comparable, but its bias becomes ours.",
      "- **Missing scores.** A missing non-hallucination score is not penalised. A missing Intelligence Index keeps a model out of tier 1.",
      "- **GPT-OSS models** score 0 on AA-Briefcase, so their tier 3 for classification rests on IFBench alone.",
      "- **Not measured at all:** speed, tone, languages other than English, safety behaviour and your own data.",
      "- **Scores age.** They were read on one day, and providers update models without changing the name.",
      "- **Legacy models** (such as GPT-4o) are not tiered, because we never recommend moving to them.",
    ].join("\n"),
  ].join("\n\n") + "\n";
}
