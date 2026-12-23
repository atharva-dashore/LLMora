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
- **No double-counting:** levers add up to the total for every model, task and quality need. The same test checks that every reason is one sentence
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
- Totals add up, and Meterline's discount stays separate, both with and without our changes
- Efficient setups and large savings are labelled correctly
- An empty workload works

## tests/catalog/catalog.test.ts (6 tests)
- Ids are unique and every recommended model has benchmark data
- All six required provider groups are present
- Models tested only at max effort are marked down once, not twice
- Models that often invent facts drop a tier for RAG
- DeepSeek peak rates are double its off-peak rates, as published
- Generated docs match the catalog

## tests/workload/draft.test.ts (6 tests)
- Large numbers can be typed as 40,000, 40k or 1.5m; anything else is rejected
- The example becomes a workload that costs $800 a month, checked by hand
- A blank form explains every missing field
- Unknown models, impossible shares and prompts too long for the model are rejected
- A saved form survives a reload, including half-finished input
- Missing, broken or outdated saved data gives a blank form

## tests/intake/extraction.test.ts (10 tests)
- **LLM output:** a reply in the agreed shape is accepted
- **LLM output:** replies that are not JSON, are cut off or have the wrong shape are rejected
- **LLM output:** invented models, unknown tasks and impossible numbers are rejected
- The schema sent to providers has no keywords they reject
- Everything the visitor did not state is marked as guessed
- Monthly math is done in code
- A number missing from the description is marked, even if the LLM says it was stated
- Stated values stay unmarked, and words become tokens as an estimate
- An unknown model or volume stays empty, so nothing can be calculated yet
- Numbers such as 40k are read correctly, and digits in model names are ignored

## tests/intake/limits.test.ts (7 tests)
These run the real SQL on a Postgres inside the test.
- The daily cap allows calls up to $3 and refuses the next one
- 50 calls started together never pass the cap
- Amounts above the cap or not above zero are refused
- Five tries an hour per visitor, without affecting others
- Rows older than 24 hours are deleted
- The stored hash hides the address and changes daily
- One IPv6 network counts as one visitor

## tests/intake/service.test.ts (12 tests)
No test calls a real LLM.
- A good reply becomes form lines
- AI off, a failure, a timeout and invalid data each fall back with a reason
- The LLM is never called past a limit, or when a limit can't be checked
- Descriptions that are too short, too long or not text are rejected
- Only redacted text is sent, and descriptions are never logged
- Redaction removes private details but keeps workload details
- Only providers that keep no data are allowed, within a fixed price
- API errors and cut-off replies count as failures
- PROMPTS.md contains the exact prompt and schema
- The endpoint says when the AI is not set up
- The AI stays off without a database
- The endpoint rejects bodies that are not JSON
