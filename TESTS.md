# Tests

Run everything with `npm test`. Run one file with `npx vitest run tests/engine/cost.test.ts`.

## tests/engine/cost.test.ts (14 tests)
- Current cost matches a hand calculation
- Long-context prices apply past the provider's threshold
- Caching charges reads for hits and writes for misses
- No caching saving below the provider's minimum prefix
- No caching saving when traffic is too low
- A hit rate set by the user replaces the estimate, with a lower cap for batch
- Hit rate rises with traffic but stays under the cap
- Gemini 4 adds no write charge before 2027-01-12
- Gemini 4 bills uncached input at 1.25x from that date, but never above the cost with writes turned off
- Gemini 4 batch jobs keep free cache writes
- Gemini 4 bills the last 2,050 tokens at the full price
- Batch discounts only the traffic that can wait
- No batch saving where the provider offers none
- Caching and batch don't stack where the provider says they don't

## tests/engine/analyze.test.ts (20 tests)
- **No double-counting:** caching is measured on the recommended model, not the one replaced
- **No double-counting:** levers add up to the total for every model, task and quality need
- Levers already in use are not credited
- Options always meet the quality requirement
- Legacy models and models too small for the request are never recommended
- Small savings are shown with a low-impact label
- Large savings are labelled meaningful, and an unchanged model has no impact
- A custom easy share changes the routing saving and is disclosed as an estimate
- Routing is used when no single cheaper model qualifies
- Routing is only an uncounted idea for "must stay frontier"
- A warning appears when a kept model is being shut down
- DeepSeek peak hours appear as a separate scenario
- The announced Gemini 4 change is a scenario until it starts, then becomes the main price
- Scenarios add up across lines
- Today's cost stays at full price, with automatic caching shown as a scenario
- A scenario shows what is left if caching saves nothing
- The assumed hit rate is disclosed, including whether the user set it
- Totals add up, and Meterline's discount stays separate
- Efficient setups and large savings are labelled correctly
- An empty workload works

## tests/catalog/catalog.test.ts (6 tests)
- Ids are unique and every recommended model has benchmark data
- All six required provider groups are present
- Models tested only at max effort are marked down once, not twice
- Models that often invent facts drop a tier for RAG
- DeepSeek peak rates are double its off-peak rates, as published
- Generated docs match the catalog

## Still required
At least 2 tests on validating LLM output, due with the AI intake on Day 2.
