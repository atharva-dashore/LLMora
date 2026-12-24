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

- [x] Check the routing shares against published research
- [x] Design fixes for the privacy, consent, access-control and deletion gaps (ARCHITECTURE.md)
- [x] Atharva: approve the design, and sharing without an email
- [x] Tables and limited account created in Neon
- [x] Atharva: Resend key in `.env.local`
- [ ] Atharva: decide on a domain. Email reaches only you without one
- [x] Atharva: approve the Day 3 commit
- [ ] Atharva: give the Day 3 hours for BUILD_LOG.md
- [x] Saved reports and public pages without personal data
- [x] Preview image and X card tags
- [x] Lead form, email and delete link
- [x] Finish the results page: "tell me when prices drop" signup under $50 a month, and a Meterline call button over $1,000

### Day 4

- [ ] Visual polish of the results and share page, with the landing page
- [ ] Landing page and LANDING_COPY.md
- [ ] ARCHITECTURE.md: what to change for 10,000 reports a day
- [ ] Mobile, accessibility, Lighthouse and security checks
- [ ] GTM.md, UNIT_ECONOMICS.md, METRICS.md
- [ ] Design.md

### Days 5 and 6

- [ ] Screenshots and demo video
- [ ] CUSTOMER_CONVERSATIONS.md and RETRO.md (Atharva)
- [ ] Final checks and submission
