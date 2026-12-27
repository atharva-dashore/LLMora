# Architecture

> Status: final, Day 6.

## System

```mermaid
flowchart TD
  U[Visitor] --> H[Landing page with a working calculator]
  H --> F[Workload form, saved in the browser]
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
  R -->|create public link| N[Reports API: rate limit, recalculates]
  N --> D[(Postgres: reports)]
  D --> P[Public page and preview image, cached]
  P -->|check your own bill| U
  R -->|email, optional| O[Leads API: rate limit]
  O --> K[(Postgres: leads)]
  O --> M[Email through Resend: report link and delete link]
```

## Data flow
1. The visitor describes the workload in words or fills in the form.
2. The LLM only turns words into form fields. Its output is checked against a schema.
3. The visitor reviews the fields, with guessed values marked, before anything is calculated.
4. The cost engine calculates the report. No AI is involved.
5. Nothing is saved until the visitor shares the report or asks for it by email. The server then recalculates it from the workload and saves the result, so an old link never changes.
6. The public page reads only the `reports` table. Emails live in `leads`.
7. A lead is saved before its email is sent, so an email problem never loses it. The visitor is told when no email went out.

## Cost engine
See [Pipelines.md](Pipelines.md) for the formulas and lever order. The engine takes a workload and returns a report. It has no network, database or clock access, so the same input always gives the same result. The report date is passed in, because some prices change on announced dates.

## Where the calculation runs
The form, engine and results run in the browser, so results are instant and form data is not sent to a server. Only a plain-English description is, if the visitor chooses to write one. The catalog holds only public prices and scores. When a report is saved, the server recalculates it from the workload instead of trusting numbers sent by the browser.

## Why this stack
- **Next.js and TypeScript:** one project covers the pages, server endpoints and preview images, and the LLM key stays on the server.
- **Zod:** one schema checks every workload line before it reaches the engine. The LLM output has its own schema, and the reviewed form then goes through this one too.
- **Postgres on Neon:** the spend cap needs a safe update when requests arrive together, which one SQL statement can do.
- **Resend:** a simple email API with a free plan of 100 emails a day. It is called directly, without another package.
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

## Pages
- `/` is the landing page. It is rebuilt once a day, so prices with a start date stay right. Its calculator uses the same engine as the full form.
- `/check` is the form and the results. "Edit every detail" on the landing page carries the setup over, but never replaces something the visitor typed.
- `/r/<id>` is a shared report, and `/forget/<token>` deletes a lead.

Every page sends headers that block framing by other sites, forms posting elsewhere, plugins, and access to the camera, microphone and location. There is no full script policy yet (see KnownIssues.md).

## Privacy of the intake
- Emails, links, keys and long numbers are removed before the text leaves our server. Names can't be detected reliably, so the form asks visitors to leave them out.
- OpenRouter may only use providers that keep no prompts and don't train on them. No IP address or user id is sent.
- The description is never saved or logged.
- IP addresses are stored only as salted hashes that change daily. IPv6 addresses are grouped by /64 network. Rows older than 24 hours are deleted by the next request, so the last rows stay if nobody visits.

## Limits on saving and email
| Limit | Value | What happens at the limit |
|---|---|---|
| Saved reports | 10 per visitor per clock hour | A message asks the visitor to try later |
| Lead form | 5 per visitor per clock hour | Same |
| Emails to one address | 3 a day | The lead is saved, and the page says no email was sent |
| Emails in total | 80 a day, below Resend's 100 | Same |

- Text fields have a length limit, and a request body can hold 20,000 characters.
- The email holds nothing the visitor typed, so the form can't be used to send someone a message.
- Sending the same request twice sends one email. The reply looks the same as an unsent email, so nobody can test whether an address signed up.
- Links in emails are built from settings, never from the request.

## The share page
`/r/<id>` is built on its first visit and cached for a day, and its preview image for a week, so a popular link rarely reaches the database. The image shows the yearly saving, or says there is little to save. The page starts with a button to check your own bill. Sharing needs no email, because every extra step would mean fewer shared links.

## Reports and leads: privacy design
`db/schema.sql` closes the gaps found in the Day 1 review. It was approved and applied on 24 Dec.

| Gap | Fix |
|---|---|
| A report could name a company | Reports never store line names, the plain-English description, email or company. The public page shows "Workload 1", "Workload 2" |
| Links could be guessed | Ids hold 128 random bits. Nothing lists reports, and search engines are asked not to index them |
| The website could read every lead | It gets its own database account, `llmora_app`. It can save and delete leads, but can't read emails or company names. The owner reads them in the Neon console |
| No record of consent | A separate, unticked box allows contact by Meterline. We store when it was ticked. Asking for a call also counts. Getting the report does not depend on it |
| No way to delete | Each email has a signed link to a page with a delete button. Opening the link alone deletes nothing, because mail scanners open links |
| Leads kept forever | Deleted after 12 months, whenever a new lead is saved |
| Duplicates | Emails are stored in lower case, and each report, email and request type is saved once |
| Old reports could break | Each report has a format version |

**Limits of this design**
- The app can still delete leads if its account is misused, but not read them.
- Deleting a lead does not remove the email from our email provider at once. Resend keeps email data for 30 days.
- The 12-month clean-up needs a new lead to trigger it.
- Someone whose email was never sent has no delete link. The owner deletes those by hand.
- Changing `RATE_LIMIT_SECRET` breaks old delete links.

## At 10,000 reports a day
That is about 7 a minute on average, and perhaps 60 a minute at busy times. The calculation runs in the browser, so it costs us nothing. These parts would break first:

| Part | Today | At 10,000 a day | Change |
|---|---|---|---|
| Report storage | A two-workload report is about 9 KB | About 90 MB a day, or 33 GB a year | Store only the workload, date and price version, and recalculate on view. Keep old price lists in the catalog. That cuts each row to about 1 KB |
| AI intake | About 650 calls a day under the $3 cap | About $5 a day if everyone used it, which passes our limit | Raise the cap with the owner's approval, or reuse the answer for identical descriptions |
| Email | 80 a day on Resend's free plan | About 1,000 if one in ten asks | A paid plan, and a queue so a slow email service doesn't delay the visitor |
| Rate limits | Each request also deletes old rows | More writes, all on one small table | Move the counts to Redis, or delete old rows on a schedule |
| Shared pages | Cached for a day after the first visit | Popular links still come from the cache | No change |
| Deleting old leads | Runs when a lead is saved | Runs too often | A daily scheduled job |

The first change would be report storage, because it fills the database even when nobody opens the reports. The numbers other than the 9 KB and the AI cost are estimates. Nothing has been load-tested.
