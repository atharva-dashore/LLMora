# Known issues

## Limits of the estimates
- **Token counts differ between providers.** The engine uses the same count for every model. Anthropic says its newer tokenizer produces about 30% more tokens than its older one.
- **Reasoning models may write more billed output.** The engine assumes output length stays the same after a switch.
- **Traffic is assumed to be even.** Bursty traffic would get more caching benefit than shown.
- **Today's cost may be too high for models that cache automatically** (OpenAI, Gemini, DeepSeek, Groq, Together). We never assume caching is active, so repeated prompts are priced at full rate unless the user says otherwise. A scenario shows the effect if caching is already working.
- **Gemini 4 users who do nothing may pay more from 2027-01-12.** Writes are on by default. For lines without caching, we assume the user turns them off.
- **Explicit caching on Gemini 3.5 Flash-Lite is not modelled**, because its storage fee depends on how long the cache is kept.
- **Cache hit rates are estimates.** No provider guarantees them. The rate is configurable and disclosed, and a scenario shows the result with no hits.
- **DeepSeek's main figure is off-peak.** Models are ranked at that rate, so a user with mostly peak traffic should read the peak scenario.
- **Easy-request shares for routing are our own estimates.** Research supports the chat value. We found no direct measurement for the other tasks (see Pipelines.md).
- **Tiers rest on one benchmark source.** Models near a threshold could move one tier.

## AI intake
- **The OpenRouter account has no credits.** It runs on a small free allowance. Several calls at once returned error 402. Visitors then see the fallback message.
- **Live testing is small:** 15 descriptions, most run once or twice with the final prompt.
- **Weekday jobs are counted for 30 days a month**, so "120 each weekday" becomes 3,600. It is marked as guessed.
- **Agent steps are not multiplied.** "120 tasks, 15 steps each" counts as 120 requests.
- **Redaction catches patterns, not names.** The form asks visitors to leave names out.
- **Guess marking has limits.** A number that is in the description but was put in the wrong field is not marked. The visitor is asked to check every value.
- **"A nightly job that tags 200k tickets" is ambiguous.** It could mean 200k each night or in total. We read it as each night and mark it as guessed.
- People sharing one IP address share the five tries an hour.

## Product gaps
- **Meterline's offer looks small next to the other savings.** It is 20% of what is left after every other lever, so $8,000 a month cut to $87 leaves only about $17 for Meterline. The results now also show 20% off today's bill for teams that change nothing. This still matters for UNIT_ECONOMICS.md.
- **The price-drop signup only collects addresses.** Nothing sends the alerts yet.
- **Email reaches only the Resend account owner until a domain is verified.** Everyone else's lead is saved, and the page says no email was sent.
- **A public report can't be deleted by the person who made it.** It holds no personal data. The owner can delete it in the Neon console.
- **Someone whose email was not sent has no delete link.** The owner deletes those by hand.
- **The report email was tested on the live site with Resend's test address only.** How X shows the card has not been checked.
- People sharing one IP address share the hourly limits.
- Some lines have fewer than three model options, because fewer than three meet the quality need for less. The page says so.
- Routing rarely wins today, because small models are now so cheap that switching everything usually saves more. Its bar in the chart will often be zero.
- A user on a model that is shutting down gets no replacement suggestion if no candidate is cheaper, only a warning.
- The yearly saving is the monthly saving times 12. It does not blend in price changes announced for later in the year; the scenario shows those.
- Removing the minimum gain means some lines now suggest a switch worth only a few dollars. They carry a low-impact label.

## Pages
- **No full script policy (CSP).** Next.js adds small inline scripts, and allowing only those would make every page render on each visit. The site shows no content written by other visitors, so the risk is low.
- **Mobile performance drops on slow computers.** PageSpeed Insights showed 100 on mobile and desktop on Day 6. On a laptop on battery, the live landing page scored 83, 84 and 89, and the form 85 and 87.
- The landing page was checked at 1512px and 390px wide, in Chrome and Edge. Safari and Firefox are not checked.
- **The business documents rest on assumptions.** Meterline is fictional, so its margins and conversion rates are estimates.

## Tooling
- `npm install` warns that ESLint 9 is no longer supported. ESLint 10 has not been tried with the Next.js rules yet.
- TypeScript stays on 6.0 because the lint tools do not support version 7.
- `next build` may add settings to `tsconfig.json`. This is normal.
