# Codebase guide

## Read in this order
1. `src/catalog/types.ts`: what a model, price and tier look like
2. `src/engine/types.ts`: what goes into the engine and what comes out
3. `src/engine/cost.ts`: the price of one line under one plan
4. `src/engine/analyze.ts`: how a recommendation is chosen
5. `src/workload/draft.ts`: how form text becomes engine input
6. `src/app/page.tsx` and `src/components/Calculator.tsx`: the landing page, and how the form page fits together
7. `src/intake/service.ts`: the steps of the AI intake
8. `src/reports/store.ts` and `src/leads/service.ts`: how reports and leads are saved

## Folders
| Path | Purpose |
|---|---|
| `src/catalog/` | Facts: models, prices, cache rules, benchmark scores, tier rules |
| `src/engine/` | Math and recommendations. No network or database |
| `src/workload/` | Form data: schema, text parsing, saving in the browser |
| `src/intake/` | AI intake: prompt, schema, limits, redaction, LLM call |
| `src/reports/` | Saves and loads public reports |
| `src/leads/` | Lead form rules, storage, delete links and email |
| `src/server/` | Database connection, rate limits and request helpers used by every endpoint |
| `src/components/` | The landing page calculator, form, results, share card, save panel, header and footer. `Seen` starts animations when they scroll into view |
| `src/lib/` | Small shared helpers, such as money formatting and the height of the light columns |
| `src/app/` | The landing page, the form page `/check`, shared styles, the share page `/r/[id]`, the delete page `/forget/[token]` and the endpoints in `api/` |
| `scripts/` | Generates docs, and creates the tables and the limited database account |
| `tests/` | Mirrors `catalog`, `engine`, `workload` and `intake`. `server` covers reports, leads and email |
| `db/schema.sql` | Tables for reports and leads, and what the website's account may do |
| `db/intake.sql` | Approved tables for the spend cap and rate limits |
| `.github/workflows/ci.yml` | Lint, type-check and tests on every push to `main` |

## The main idea
A **plan** is one way to run a workload line: which models, caching on or off, batch on or off. `monthlyCost(line, plan)` prices it. Every lever moves from one plan to the next, and its saving is the difference in cost. An optional third argument, `rates`, sets the date and whether DeepSeek is priced at peak.

## Common changes
- **Update a price:** edit `src/catalog/models.ts` and `PRICES_CHECKED_ON` in `providers.ts`, then run `npm run docs:generate`.
- **Add a model:** add it to `models.ts` and its scores to `benchmarks.ts`, then run `npm run docs:generate`.
- **Add an announced price change:** set `cache.upcoming` on the model's cache rules. The engine shows it as a scenario until its date, then uses it.
- **Change the prompt or its schema:** edit `src/intake/prompt.ts` or `extraction.ts`, then run `npm run docs:generate`.
- **Change what a saved report contains:** raise `FORMAT_VERSION` in `src/reports/store.ts` and convert older reports in `loadReport`.
- **Change colours, type or buttons:** edit the tokens and classes in `src/app/globals.css`, then update `Design.md`. Preview images keep their own copy of the colours in `src/lib/ogLight.tsx` and the `opengraph-image.tsx` files.
- **Change an assumption:** edit `src/engine/assumptions.ts`, then update `Pipelines.md`.
