# LLMora

LLMora is a free LLM cost optimizer. An engineer or founder describes their LLM workload and sees what they spend today, which cheaper setup would meet their quality needs, and why. It is built for Meterline, a fictional company that sells discounted LLM capacity.

> **Status (Day 1):** the cost engine, model catalog and tests work. The user interface, AI intake, reports and email are not built yet.

- **Live URL:** not deployed yet
- **Demo video:** not recorded yet
- **Screenshots:** to be added when the interface exists

## Quick start

Requires Node.js 22 or newer. No environment variables are needed yet.

```bash
git clone https://github.com/atharva-dashore/LLMora.git
cd LLMora
npm install
npm run dev            # http://localhost:3000
npm test               # all automated tests
npm run lint
npm run typecheck
npm run docs:generate  # rebuild PRICING_SOURCES.md and MODEL_TIERS.md from the catalog
```

Deployment steps will be added with the first deploy.

## Decisions

1. **Tiers come from a formula, not opinion.** Published scores go through fixed rules. This is less flexible than hand-placing models, but anyone can check it.
2. **Choose the model first, then caching, then batch.** The model sets the cache and batch prices, so any other order would count savings that disappear after a switch.
3. **Rank by final cost, not list price.** A model with a higher list price can be cheaper once its caching and batch discounts apply.
4. **Estimate cache hits from traffic.** We could have assumed every repeated prompt is cached. That would overstate savings for small apps, whose cache often expires between requests.
5. **Label small savings, don't hide them.** The user decides whether a few dollars is worth the work. The cost is a longer report.
6. **Generate the pricing and tier docs from code.** It adds a small script, but the docs can't disagree with the numbers the engine uses. A test enforces it.
