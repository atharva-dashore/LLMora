# Architecture

> Parts marked **(planned)** are designed but not built. Status: Day 1.

## System

```mermaid
flowchart TD
  U[Visitor] --> F[Workload form - planned]
  U --> T[Plain-English text box - planned]
  T --> I[Intake API: rate limit, length limit, spend cap - planned]
  I --> L[LLM via OpenRouter - planned]
  L --> Z[Schema check - planned]
  Z -->|valid| V[User reviews and edits]
  Z -->|invalid, timeout or cap hit| F
  F --> V
  V --> E[Cost engine: pure TypeScript]
  C[(Catalog: prices, cache rules, tiers)] --> E
  E --> R[Results page - planned]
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

## Why this stack
- **Next.js and TypeScript:** one project covers the pages, server endpoints and preview images, and the LLM key stays on the server.
- **Zod (planned use):** one schema can check both form input and LLM output.
- **Postgres on Neon (planned):** the spend cap needs a safe update when requests arrive together, which one SQL statement can do.
- **Vitest:** fast tests that share the app's TypeScript setup.

## Keeping LLM cost and latency bounded (planned)
- Limit input length, output length, time per call, and requests per IP.
- Reserve the worst-case cost in the database before each call. Stop at about $3 a day, below the $5 limit.
- If a limit is reached, the call fails or the AI is off, the manual form still works.

## Database review (before applying)
`db/schema.sql` is a proposal. No database exists yet, and the schema has not been run. These are findings, not changes.

**Access controls**
- The schema defines no roles or permissions, so whichever account the app uses could read everything. Suggested: an app role limited to the operations it needs, and a separate owner role for migrations.
- Report ids must come from a secure random generator with at least 128 bits, because the link is the only protection.
- The connection string must stay on the server. No endpoint should list reports.

**Privacy separation**
- Good: email, company and role live only in `leads`, and the public page needs only `reports`.
- Gap: `reports.workload` includes the user's free-text line labels, which could name a company. Suggested: leave labels out of the public page, or warn the user before sharing.
- Gap: the visitor's plain-English text should not be saved in `reports`.
- Gap: there is no consent time, unsubscribe marker or deletion rule for `leads`.
- A hashed IP is still personal data. Rows in `rate_limits` need regular deletion and a secret salt.

**Migration readiness**
- There is one plain SQL file: no migration tool, version history or rollback.
- `unique (report_id, email, kind)` does not stop duplicates when `report_id` is empty, because Postgres treats empty values as different. Price-alert signups could repeat.
- `email` is case-sensitive, so the same address can be stored twice.
- Saved results have no version number, so old reports could break when the result format changes.
- `llm_spend` has no check against negative values.

**Decision (22 Dec):** the schema is not applied until the privacy, consent, access-control and deletion gaps are fixed. After that, test the migration on an empty database branch first.

## At 10,000 reports a day
To be completed once the database and deployment exist and can be measured.
