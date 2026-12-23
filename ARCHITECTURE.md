# Architecture

> Parts marked **(planned)** are designed but not built. Status: end of Day 2.

## System

```mermaid
flowchart TD
  U[Visitor] --> F[Workload form, saved in the browser]
  U --> T[Plain-English text box]
  T --> I[Intake API: length limit, rate limit, spend cap]
  I <--> Q[(Postgres: spend, rate limits)]
  I -->|within limits, redacted text| L[LLM via OpenRouter]
  I -->|limit reached or AI off| F
  L --> Z[Schema check, then guessed values marked]
  Z -->|valid| V[User reviews and edits]
  Z -->|invalid or timeout| F
  F --> S[Workload schema: Zod]
  V --> S
  S -->|errors| F
  S -->|valid| E[Cost engine: pure TypeScript]
  C[(Catalog: prices, cache rules, tiers)] --> E
  E --> R[Results view]
  R --> D[(Postgres: reports, leads - planned)]
  D --> P[Public report and preview image - planned]
  D --> M[Email with report link - planned]
```

## Data flow
1. The visitor describes the workload in words or fills in the form.
2. The LLM only turns words into form fields. Its output is checked against a schema.
3. The visitor reviews the fields, with guessed values marked, before anything is calculated.
4. The cost engine calculates the report. No AI is involved.
5. The report is saved with the prices used, so an old link never changes.
6. The public page reads only the `reports` table. Emails live in `leads`.

## Cost engine
See [Pipelines.md](Pipelines.md) for the formulas and lever order. The engine takes a workload and returns a report. It has no network, database or clock access, so the same input always gives the same result. The report date is passed in, because some prices change on announced dates.

## Where the calculation runs
The form, engine and results run in the browser, so results are instant and form data is not sent to a server. Only a plain-English description is, if the visitor chooses to write one. The catalog holds only public prices and scores. When reports are saved, the server must recalculate them from the workload instead of trusting numbers sent by the browser.

## Why this stack
- **Next.js and TypeScript:** one project covers the pages, server endpoints and preview images, and the LLM key stays on the server.
- **Zod:** one schema checks every workload line before it reaches the engine. The LLM output has its own schema, and the reviewed form then goes through this one too.
- **Postgres on Neon:** the spend cap needs a safe update when requests arrive together, which one SQL statement can do.
- **Vitest:** fast tests that share the app's TypeScript setup.

## Keeping LLM cost and latency bounded
Tested on 23 Dec with a live model and the hosted database. A typical call takes 2 to 3 seconds and costs about $0.0005.

| Limit | Value | Why |
|---|---|---|
| Description | 10 to 2,000 characters | Enough for several workloads |
| Tries | 5 per visitor per clock hour | A visitor can use 10 around the turn of an hour, which is acceptable |
| Daily spend | $3, counted in UTC | Leaves room below the $5 limit |
| Reply | 3,000 tokens | Enough for 10 workloads |
| Time | 20 seconds, one attempt | The manual form is a faster way out than a retry |

- **The cap can't be passed by requests that arrive together.** Before each call, one SQL statement adds the worst-case cost (about $0.005) only if the total stays within $3. Nothing is refunded, so the count is always too high, never too low. That allows about 650 calls a day.
- **The worst case is enforced.** OpenRouter is told to refuse any provider above our price ceiling, and a request's size in bytes limits its input tokens.
- **Limits work across server instances**, because both counts are in Postgres, not in memory.
- **If the database can't confirm a limit, no LLM call is made.**
- **When the cap is hit,** the visitor sees "This feature has reached its limit for today" and can still use the form.

## Privacy of the intake
- Emails, links, keys and long numbers are removed before the text leaves our server. Names can't be detected reliably, so the form asks visitors to leave them out.
- OpenRouter may only use providers that keep no prompts and don't train on them. No IP address or user id is sent.
- The description is never saved or logged.
- IP addresses are stored only as salted hashes that change daily. IPv6 addresses are grouped by /64 network. Rows older than 24 hours are deleted by the next request, so the last rows stay if nobody visits.

## Database review (before applying)
`db/schema.sql` (reports and leads) is a proposal and has not been run. `db/intake.sql` (spend and rate limits) was approved on 23 Dec and tested on a local Postgres. It is now applied to the Neon database. The list below is findings, not changes.

**Access controls**
- The schema defines no roles or permissions, so whichever account the app uses could read everything. Suggested: an app role limited to the operations it needs, and a separate owner role for migrations.
- Report ids must come from a secure random generator with at least 128 bits, because the link is the only protection.
- The connection string must stay on the server. No endpoint should list reports.

**Privacy separation**
- Good: email, company and role live only in `leads`, and the public page needs only `reports`.
- Gap: `reports.workload` includes the user's free-text line labels, which could name a company. Suggested: leave labels out of the public page, or warn the user before sharing.
- Gap: the visitor's plain-English text should not be saved in `reports`.
- Gap: there is no consent time, unsubscribe marker or deletion rule for `leads`.
- Fixed: a hashed IP is still personal data, so `rate_limits` uses a secret salt that changes daily and deletes old rows.

**Migration readiness**
- There is one plain SQL file: no migration tool, version history or rollback.
- `unique (report_id, email, kind)` does not stop duplicates when `report_id` is empty, because Postgres treats empty values as different. Price-alert signups could repeat.
- `email` is case-sensitive, so the same address can be stored twice.
- Saved results have no version number, so old reports could break when the result format changes.
- Fixed: `llm_spend` now rejects negative values.

**Decision (22 Dec, repeated 23 Dec):** reports and leads are not applied until the privacy, consent, access-control and deletion gaps are fixed. After that, test the migration on an empty database branch first.

## At 10,000 reports a day
To be completed once the database and deployment exist and can be measured.
