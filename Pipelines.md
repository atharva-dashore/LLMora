# Logic, connections and pipelines

## How the files connect

```
src/catalog/models.ts ─ prices, cache rules ─┐
src/catalog/providers.ts ─ batch discounts ──┤
src/catalog/benchmarks.ts → tiers.ts ────────┤
src/engine/assumptions.ts ───────────────────┤
                                             ▼
form text → workload/draft.ts → workload/schema.ts → workload
workload → analyze.ts → cost.ts → explain.ts → report → components/Results.tsx

catalog → scripts/docs.ts → PRICING_SOURCES.md, MODEL_TIERS.md
```

## Landing page calculator
1. `LiveHero.tsx` holds one workload line. The four examples only fill in its values.
2. Every change runs `analyzeLine`, the same function the full report uses.
3. The share of the bill that is left goes to `lib/light.ts`, which sets the height of the light columns. Shared reports and preview images use the same function.
4. **Edit every detail** saves the setup as a form draft and opens `/check`. If the form already has something in it, that stays.

## Intake pipeline (optional)
1. `IntakeBox.tsx` sends the description to `/api/intake`.
2. `intake/service.ts` checks, in this order: AI on, length, tries this hour, spend today. Private details are removed before the spend check.
3. `openrouter.ts` asks the LLM for JSON in a fixed shape. `extraction.ts` rejects anything else.
4. `toDraft.ts` turns the reply into form fields. It does all the math and lists each guessed value in `inferred`.
5. The page adds the lines to the form and marks each guess. Editing a field removes its mark. **Nothing is calculated until the visitor selects Calculate savings.**
6. On any failure the visitor sees why, and the form below still works.

A value is marked as guessed when the LLM says so, when it came from an estimate, or when its number or model name is not in the description. An unknown model or request volume stays empty.

| Estimate (`toDraft.ts`) | Value |
|---|---|
| Short, medium, long prompt | 500, 1,500, 4,000 tokens |
| Short, medium, long reply | 50, 300, 1,000 tokens |
| Share described as none, some, most, all | 0%, 30%, 70%, 100% |
| Month | 30 days |
| Length not mentioned | A typical size for the task |

These sizes are our own estimates, which is why they are always marked.

## Form pipeline
1. `Calculator.tsx` reads the draft from `workload/store.ts`, which saves every change in the browser.
2. The draft keeps numbers as typed, so half-finished input survives a reload.
3. **Calculate savings** runs `parseDraft`: "40k" becomes 40000 and "60" percent becomes 0.6. The schema then checks each line.
4. If anything is wrong, each field shows its error and the first one gets focus.
5. If all is valid, `analyzeWorkload` runs with today's date and the results appear. Later edits mark them as out of date.

## Report pipeline (`analyzeWorkload`)
For each workload line:
1. Calculate today's cost, including caching or batch if the user already uses them.
2. Find candidates: a high enough tier for the task, a big enough context window, and cheaper than today.
3. Price each candidate with its own caching and batch rules. Sort by that final cost. On a tie, prefer the current provider.
4. Compare switching with routing and take the cheaper one, if it beats tuning the current model by at least a cent.
5. Label the change **low impact** if it saves less than $20 a month or less than 10%. Small savings are labelled, never hidden.
6. Measure each lever in order, and keep up to three options to compare.
7. Reprice the same recommendation under other published rates (see Scenarios).
8. Write a one-sentence reason, short notes (low impact, test first, shutdown date) and the assumptions behind the line.

Then add the lines together.

## Saving pipeline
1. **Create public link** sends the workload to `POST /api/reports`.
2. The server checks the rate limit and the workload schema, removes the names and recalculates the report.
3. It saves the result under a random id. The page `/r/<id>` and its preview image read it from there.
4. **Email me this report** does the same first, then sends the details to `POST /api/leads`.
5. The server saves the lead, checks the email limits and sends the email.
6. The delete link in the email opens `/forget/<token>`. Its button calls `POST /api/forget`, which deletes the lead.

The kind of request depends on the monthly saving: a price-drop signup for small bills, the report by default, and a call request if a visitor with large savings asks for one.

## Formulas
Prices are USD per 1M tokens.

- **List cost** = requests × (input tokens × input price + output tokens × output price) ÷ 1,000,000
- **Cache hit rate** = min(90%, 1 − e^(−requests per cache lifetime))
- **Cached prefix price** = hit rate × read price + (1 − hit rate) × write price
- **Batch** = live share at normal cost + waiting share at the discounted cost
- **Routing** = easy share on the small model + the rest on the current model
- **Meterline** = 20% of the remaining cost, shown separately. Beside it: 20% of today's cost, if the user changes nothing. The two are alternatives and are never added together
- **Gemini 4 caching** = the last 2,050 input tokens are never cached. From 2027-01-12, all uncached live input is billed at 1.25x; batch writes stay free

Where a provider sells two cache lifetimes, the engine uses the cheaper one. Caching and batch are applied only when they lower the cost.

## Lever order
1. **Downgrade or routing**, never both
2. **Caching**
3. **Batch**
4. **Meterline's 20%**, outside the headline

Each lever's saving is the cost before it minus the cost after it. They always add up to the total, so nothing is counted twice.

## Scenarios
The main figures use the rates in force on the report date. A scenario prices the same recommendation another way, and appears only when it changes the numbers. We never assume caching is already active: today's cost is at full price unless the user says otherwise.

| Scenario | Appears when |
|---|---|
| Automatic caching is already lowering today's bill | The current model caches automatically and the user hasn't said they use it |
| Caching gives no savings at all | The main figures include a caching saving |
| DeepSeek peak hours (2x) | DeepSeek is the current or recommended model |
| Announced prices from 2027-01-12 | A Gemini 4 model is involved and the date has not passed |

Pass the report date as `rates.asOf` to `analyzeWorkload`. The default is the day prices were checked.

## Assumptions (`src/engine/assumptions.ts`)
| Assumption | Value | Why |
|---|---|---|
| Highest cache hit rate | 90% | Deploys and evictions cause misses |
| Cache hit rate | estimated from traffic | A workload line can set its own `cacheHitRate`. The rate used is always disclosed |
| Highest cache hit rate in batch | 30% | Batch jobs run in any order |
| Low-impact label | under $20 a month or under 10% | Switching models takes engineering time |
| DeepSeek rate | off-peak | It covers about 79% of the week; peak is shown separately |
| Easy share: classification | 60% | Most items are clear-cut |
| Easy share: chat, summarisation | 50% | Many requests are routine |
| Easy share: RAG | 40% | Needs reading and judgment |
| Easy share: code | 30% | Mistakes are costly |
| Easy share: agentic | 20% | Errors build up over steps |

The easy shares are our own estimates, not guaranteed savings. A workload line can set its own `easyShare`, and every routed line states the share it used.

**Checked against published research on 2026-12-24.** The share sent to the small model, using each paper's best router:

| Source | Test | Small model's share | Quality kept |
|---|---|---|---|
| [RouteLLM](https://arxiv.org/html/2406.18665v4), table 1 | MT Bench (chat) | 87% | 95% of GPT-4's score |
| RouteLLM, table 2 | MMLU (knowledge questions) | 65% | 92% of GPT-4's score |
| RouteLLM, table 3 | GSM8K (maths) | 66% | 87% of GPT-4's score |
| [Hybrid LLM](https://arxiv.org/html/2404.14618v1) | Mixed instructions | up to 40% | No drop |

- **Chat at 50%** sits inside this range.
- **Lower shares for harder work** fit the pattern: maths and knowledge questions lost more quality than chat.
- **Classification, summarisation, RAG, code and agentic work** were not measured directly, so those values remain our judgment.
- The papers use 2023 models. Results with current models may differ.
