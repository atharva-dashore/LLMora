# Tasks

## Completed

- [x] Project setup: Next.js, TypeScript, Tailwind, ESLint, Vitest
- [x] CI workflow file
- [x] Prices and cache/batch rules from official pages
- [x] Quality tiers from published benchmarks
- [x] Cost engine with all levers
- [x] 40 tests
- [x] Configurable cache hit rate with caching scenarios
- [x] Atharva: approve the Day 1 revisions
- [x] Day 1 hours in BUILD_LOG.md
- [x] First commits, GitHub repository and first push (CI results are in the repository's Actions tab)
- [x] Atharva: approve Day 1
- [x] Day 1 review changes: tier reasoning, configurable routing shares, low-impact labels, DeepSeek and Gemini scenarios
- [x] Review of the proposed database schema (findings in ARCHITECTURE.md)
- [x] Generated PRICING_SOURCES.md and MODEL_TIERS.md

- [x] Workload form that survives a reload
- [x] Basic results view: headline numbers, savings chart, reasons, model comparison, impact labels, scenarios and assumptions

- [x] AI intake: schema validation, guessed values marked, review step and manual fallback
- [x] Rate limits, length limit and $3 daily spend cap
- [x] 3 tests on LLM output, 29 intake tests in total
- [x] PROMPTS.md
- [x] Atharva: OpenRouter key and Neon database URL in `.env.local`
- [x] Two intake tables created, and the intake tested with a live model
- [x] Second Meterline comparison: 20% off if the user keeps their current models
- [x] Atharva: spot-check prices (six base prices match)
- [x] Day 2 hours in BUILD_LOG.md
- [x] Atharva: approve Day 2 commits and push
- [x] Day 2 files checked against the assignment

## In progress

- [ ] Atharva: before the deploy, add $5 of OpenRouter credit and lower the key limit from $50. Leave `AI_MODELS` empty on the server
- [ ] First deploy: postponed from Day 1 by Atharva (needs Vercel)

## Pending

### Day 3

- [ ] Check the routing shares against published research (moved from Day 2)
- [ ] Fix the privacy, consent, access-control and deletion gaps listed in ARCHITECTURE.md. The schema must not be applied before this
- [ ] Saved reports and public pages without personal data
- [ ] Preview image and X card tags
- [ ] Lead form and email (needs a domain to reach other people)
- [ ] Finish the results page: visual polish, "tell me when prices drop" signup under $50 a month, and a Meterline call button over $1,000

### Day 4

- [ ] Landing page and LANDING_COPY.md
- [ ] ARCHITECTURE.md: what to change for 10,000 reports a day
- [ ] Mobile, accessibility, Lighthouse and security checks
- [ ] GTM.md, UNIT_ECONOMICS.md, METRICS.md
- [ ] Design.md

### Days 5 and 6

- [ ] Screenshots and demo video
- [ ] CUSTOMER_CONVERSATIONS.md and RETRO.md (Atharva)
- [ ] Final checks and submission
