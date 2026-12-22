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
- **Easy-request shares for routing are our own estimates.** They need checking against published research.
- **Tiers rest on one benchmark source.** Models near a threshold could move one tier.

## Product gaps
- Routing rarely wins today, because small models are now so cheap that switching everything usually saves more. Its bar in the chart will often be zero.
- A user on a model that is shutting down gets no replacement suggestion if no candidate is cheaper, only a warning.
- The yearly saving is the monthly saving times 12. It does not blend in price changes announced for later in the year; the scenario shows those.
- Removing the minimum gain means some lines now suggest a switch worth only a few dollars. They carry a low-impact label.

## Tooling
- `npm install` warns that ESLint 9 is no longer supported. ESLint 10 has not been tried with the Next.js rules yet.
- TypeScript stays on 6.0 because the lint tools do not support version 7.
- `next build` may add settings to `tsconfig.json`. This is normal.
