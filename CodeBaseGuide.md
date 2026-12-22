# Codebase guide

## Read in this order
1. `src/catalog/types.ts`: what a model, price and tier look like
2. `src/engine/types.ts`: what goes into the engine and what comes out
3. `src/engine/cost.ts`: the price of one line under one plan
4. `src/engine/analyze.ts`: how a recommendation is chosen

## Folders
| Path | Purpose |
|---|---|
| `src/catalog/` | Facts: models, prices, cache rules, benchmark scores, tier rules |
| `src/engine/` | Math and recommendations. No network or database |
| `src/app/` | Pages. Only a placeholder so far |
| `scripts/` | Generates the pricing and tier docs |
| `tests/` | Mirrors `catalog` and `engine` |
| `db/schema.sql` | Proposed database tables, not applied |
| `.github/workflows/ci.yml` | Lint, type-check and tests on every push to `main` |

## The main idea
A **plan** is one way to run a workload line: which models, caching on or off, batch on or off. `monthlyCost(line, plan)` prices it. Every lever moves from one plan to the next, and its saving is the difference in cost. An optional third argument, `rates`, sets the date and whether DeepSeek is priced at peak.

## Common changes
- **Update a price:** edit `src/catalog/models.ts` and `PRICES_CHECKED_ON` in `providers.ts`, then run `npm run docs:generate`.
- **Add a model:** add it to `models.ts` and its scores to `benchmarks.ts`, then run `npm run docs:generate`.
- **Add an announced price change:** set `cache.upcoming` on the model's cache rules. The engine shows it as a scenario until its date, then uses it.
- **Change an assumption:** edit `src/engine/assumptions.ts`, then update `Pipelines.md`.
