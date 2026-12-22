# Build log

## Day 1 — 2026-12-22
**Hours worked:** 3
**Shipped today:** Project setup with lint, type-check, tests and a CI workflow. Catalog of 27 models from 7 providers with prices from official pages. Quality tiers calculated from published benchmarks. Cost engine with downgrade, routing, caching, batch and the separate Meterline discount. 40 passing tests. Proposed database schema, reviewed but not applied. After a review by Atharva: small savings are labelled instead of hidden, DeepSeek peak and off-peak rates are shown separately, Gemini caching follows the rules in force on the report date, and the assumed cache hit rate is configurable, disclosed and shown as scenarios.
**Learned:** Llama no longer has a public per-token price on Groq or Together, so other open-weight models represent that group. OpenAI shuts down GPT-4o and GPT-4.1 on 2027-01-14. Gemini 4 starts charging for cache writes on 2027-01-12.
**Stuck on:** The first tier rules marked some models down twice; fixed by changing the order of the rules. The first Gemini version charged for cache writes too early, and also in batch jobs, where Google keeps them free. The LMArena leaderboard blocks automated access, so tiers rest on Artificial Analysis.
**Tomorrow:** Workload form, basic results view, AI intake with validation and fallback, rate limits and spend cap.

Assumptions made today:
- The first deploy is postponed to a later day.
- DeepSeek's main figures use its off-peak rate, with peak hours as a separate scenario.
- Gemini 4 caching uses today's rules, with the January 2027 change as a separate scenario.
- DeepSeek sells only two models, so it has no mid-tier entry.
- Cache lifetimes or minimums that providers don't publish use cautious values, listed in PRICING_SOURCES.md.
