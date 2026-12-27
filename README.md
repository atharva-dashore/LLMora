# LLMora

LLMora is a free LLM cost optimizer. An engineer or founder describes their LLM workload and sees what they spend today, which cheaper setup would meet their quality needs, and why. It is built for Meterline, a fictional company that sells discounted LLM capacity.

> **Status:** live on Vercel with every feature on.

- **Live URL:** https://llmora-beryl.vercel.app
- **Demo video:** https://llmora-beryl.vercel.app/demo.webm (48 seconds, captions, no sound)

![Landing page with a working calculator](docs/screenshots/landing.png)

![The result: a bill of $800 a month could be $18.31](docs/screenshots/results.png)

![Where the savings come from, step by step](docs/screenshots/savings.png)

![A public report that anyone can open](docs/screenshots/shared-report.png)

![The workload form with a running total](docs/screenshots/form.png)

## Quick start

Requires Node.js 22 or newer. The app runs without any environment variables; only the AI intake, saving and email are off.

```bash
git clone https://github.com/atharva-dashore/LLMora.git
cd LLMora
npm install
npm run dev            # http://localhost:3000
npm test               # all automated tests
npm run lint
npm run typecheck
npm run docs:generate  # rebuild PRICING_SOURCES.md, MODEL_TIERS.md and the generated parts of PROMPTS.md
```

### Turn on the AI intake, saving and email
1. Copy `.env.example` to `.env.local`. Git ignores this file.
2. Fill in the values:

| Variable | Purpose |
|---|---|
| `OPENROUTER_API_KEY` | Calls the LLM. Give the key a low credit limit |
| `DATABASE_URL` | Neon Postgres, for limits, reports and leads. Start with the owner's string; step 3 replaces it with a limited account |
| `RATE_LIMIT_SECRET` | Any long random text, used to hash IP addresses and sign delete links |
| `AI_MODELS` | Optional list of models to try in order. Empty means the paid defaults |
| `AI_INTAKE` | Set to `off` to turn the intake off |
| `RESEND_API_KEY` | Sends the report email. Without it, leads are saved but not emailed |
| `EMAIL_FROM` | Sender on a domain verified in Resend. Empty uses a test sender that only reaches the Resend account owner |
| `SITE_URL` | Public address used in links. Optional on Vercel |

3. Run `npm run db:setup` once. It creates the tables and a limited database account, then updates `.env.local`. `DATABASE_OWNER_URL` stays on your computer and never goes to the server.

### Deploy to Vercel
1. Import the GitHub repository in Vercel. It detects Next.js, so no build settings are needed.
2. Run `npm run db:setup` on your computer first, so `DATABASE_URL` is the limited account.
3. In **Settings > Environment Variables**, add `OPENROUTER_API_KEY`, `DATABASE_URL`, `RATE_LIMIT_SECRET` and `RESEND_API_KEY`. The others are optional. Never add `DATABASE_OWNER_URL`.
4. Redeploy, because new values only reach a new deployment. Every push to `main` also deploys.

## Decisions

1. **Tiers come from a formula, not opinion.** Published scores go through fixed rules. This is less flexible than placing models by hand, but anyone can check it.
2. **Choose the model first, then caching, then batch.** The model sets the cache and batch prices, so any other order would count savings that disappear after a switch. The cost is that caching and batch look small in the chart.
3. **Estimate cache hits from traffic.** Assuming every repeated prompt is cached would show bigger savings, but overstate them for small apps, whose cache often expires between requests.
4. **Label small savings, don't hide them.** The user decides whether a few dollars is worth the work. The cost is a longer report.
5. **The LLM reads and code calculates.** Guessed values are marked, and an unknown volume stays empty instead of being made up. The user has more to check, but no number comes from an unseen guess.
