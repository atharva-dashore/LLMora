# Logic, connections and pipelines

## How the files connect

```
src/catalog/models.ts ─ prices, cache rules ─┐
src/catalog/providers.ts ─ batch discounts ──┤
src/catalog/benchmarks.ts → tiers.ts ────────┤
src/engine/assumptions.ts ───────────────────┤
                                             ▼
workload → analyze.ts → cost.ts → explain.ts → report

catalog → scripts/docs.ts → PRICING_SOURCES.md, MODEL_TIERS.md
```

## Report pipeline (`analyzeWorkload`)
For each workload line:
1. Calculate today's cost, including caching or batch if the user already uses them.
2. Find candidates: a high enough tier for the task, a big enough context window, and cheaper than today.
3. Price each candidate with its own caching and batch rules. Sort by that final cost. On a tie, prefer the current provider.
4. Compare switching with routing and take the cheaper one, if it beats tuning the current model by at least a cent.
5. Label the change **low impact** if it saves less than $20 a month or less than 10%. Small savings are labelled, never hidden.
6. Measure each lever in order, and keep up to three options to compare.
7. Reprice the same recommendation under other published rates (see Scenarios).
8. List the assumptions behind the line, so they can be shown next to the savings.

Then add the lines together.

## Formulas
Prices are USD per 1M tokens.

- **List cost** = requests × (input tokens × input price + output tokens × output price) ÷ 1,000,000
- **Cache hit rate** = min(90%, 1 − e^(−requests per cache lifetime))
- **Cached prefix price** = hit rate × read price + (1 − hit rate) × write price
- **Batch** = live share at normal cost + waiting share at the discounted cost
- **Routing** = easy share on the small model + the rest on the current model
- **Meterline** = 20% of the remaining cost, shown separately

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

The easy shares are our own estimates, not guaranteed savings. A workload line can set its own `easyShare`, and every routed line states the share it used. The defaults still need checking against published routing research.
