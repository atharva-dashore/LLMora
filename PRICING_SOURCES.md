# Pricing sources

<!-- Generated from src/catalog by `npm run docs:generate`. Edit the data, not this file. -->

Every price the engine uses, in USD, read from the provider's own page on 2026-12-22. A "write" price equal to the input price means the provider adds no charge for writing to the cache.

## Anthropic
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: write $10 / read $0.2 per 1M tokens (Claude Fable 5.2, 5-minute lifetime) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: write $16 / read $0.2 per 1M tokens (Claude Fable 5.2, 1-hour lifetime) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Opus 5.6: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: write $5 / read $0.2 per 1M tokens (Claude Opus 5.6, 5-minute lifetime) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: write $8 / read $0.2 per 1M tokens (Claude Opus 5.6, 1-hour lifetime) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 5.6: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: write $2.5 / read $0.1 per 1M tokens (Claude Sonnet 5.6, 5-minute lifetime) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: write $4 / read $0.1 per 1M tokens (Claude Sonnet 5.6, 1-hour lifetime) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 5.5 (requests over 100,000 input tokens): input $0.5 / output $2.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: write $0.125 / read $0.01 per 1M tokens (Claude Haiku 5.5, 5-minute lifetime) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: write $0.2 / read $0.01 per 1M tokens (Claude Haiku 5.5, 1-hour lifetime) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 4.6: input $3 / output $15 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: write $3.75 / read $0.3 per 1M tokens (Claude Sonnet 4.6, 5-minute lifetime) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: write $6 / read $0.3 per 1M tokens (Claude Sonnet 4.6, 1-hour lifetime) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 4.5: input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: write $1.25 / read $0.1 per 1M tokens (Claude Haiku 4.5, 5-minute lifetime) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: write $2 / read $0.1 per 1M tokens (Claude Haiku 4.5, 1-hour lifetime) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Batch: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing#batch-processing — checked 2026-12-22
- Caching rules (minimum length, lifetime): https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-22

## OpenAI
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.3 Astra (requests over 272,000 input tokens): input $16 / output $60 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Prompt caching: write $10 / read $0.4 per 1M tokens (GPT-6.3 Astra, 30-minute lifetime) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Prompt caching: write $20 / read $0.4 per 1M tokens (GPT-6.3 Astra, 12-hour lifetime) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.2 Sol (requests over 272,000 input tokens): input $4 / output $15 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Prompt caching: write $2.5 / read $0.1 per 1M tokens (GPT-6.2 Sol, 30-minute lifetime) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Prompt caching: write $5 / read $0.1 per 1M tokens (GPT-6.2 Sol, 12-hour lifetime) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.1 Terra (requests over 272,000 input tokens): input $2 / output $7.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Prompt caching: write $1.25 / read $0.05 per 1M tokens (GPT-6.1 Terra, 30-minute lifetime) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Prompt caching: write $2.5 / read $0.05 per 1M tokens (GPT-6.1 Terra, 12-hour lifetime) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6 Luna (requests over 272,000 input tokens): input $0.2 / output $0.75 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Prompt caching: write $0.125 / read $0.01 per 1M tokens (GPT-6 Luna, 30-minute lifetime) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Prompt caching: write $0.25 / read $0.01 per 1M tokens (GPT-6 Luna, 12-hour lifetime) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-4o: input $2.5 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Prompt caching: write $2.5 / read $1.25 per 1M tokens (GPT-4o, 5-minute lifetime) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-4o mini: input $0.15 / output $0.6 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Prompt caching: write $0.15 / read $0.075 per 1M tokens (GPT-4o mini, 5-minute lifetime) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-4.1: input $2 / output $8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Prompt caching: write $2 / read $0.5 per 1M tokens (GPT-4.1, 5-minute lifetime) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Batch: 50% off input and output — https://developers.openai.com/api/docs/guides/batch — checked 2026-12-22
- Caching rules (minimum length, lifetime): https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-22
- Our assumption: OpenAI says 5 to 10 minutes and a model-dependent minimum; we use 5 minutes and 1,024 tokens.
- GPT-4o shuts down on 2027-01-14: https://developers.openai.com/api/docs/deprecations — checked 2026-12-22
- GPT-4o mini shuts down on 2027-01-14: https://developers.openai.com/api/docs/deprecations — checked 2026-12-22
- GPT-4.1 shuts down on 2027-01-14: https://developers.openai.com/api/docs/deprecations — checked 2026-12-22

## Google
- Gemini Carbon: input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Prompt caching: write $4 / read $0.2 per 1M tokens (Gemini Carbon, 5-minute lifetime) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Prompt caching from 2027-01-12 (announced): write $5 / read $0.2 per 1M tokens (Gemini Carbon, 5-minute lifetime) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Gemini Neon: input $3 / output $15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Prompt caching: write $3 / read $0.15 per 1M tokens (Gemini Neon, 5-minute lifetime) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Prompt caching from 2027-01-12 (announced): write $3.75 / read $0.15 per 1M tokens (Gemini Neon, 5-minute lifetime) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Gemini Helium: input $1.5 / output $7.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Prompt caching: write $1.5 / read $0.075 per 1M tokens (Gemini Helium, 5-minute lifetime) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Prompt caching from 2027-01-12 (announced): write $1.875 / read $0.075 per 1M tokens (Gemini Helium, 5-minute lifetime) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Gemini Hydrogen: input $1.5 / output $7.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Prompt caching: write $1.5 / read $0.075 per 1M tokens (Gemini Hydrogen, 5-minute lifetime) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Prompt caching from 2027-01-12 (announced): write $1.875 / read $0.075 per 1M tokens (Gemini Hydrogen, 5-minute lifetime) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Prompt caching: write $0.3 / read $0.03 per 1M tokens (Gemini 3.5 Flash-Lite, 5-minute lifetime) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-22
- Batch: 50% off input and output — https://ai.google.dev/gemini-api/docs/batch-api — checked 2026-12-22
- Caching rules (minimum length, lifetime): https://ai.google.dev/gemini-api/docs/caching — checked 2026-12-22
- Our assumption: Until 2027-01-12 Google promises no cache lifetime for Gemini 4 (best effort, up to 24 hours); we use 5 minutes. From that date we bill all uncached input at the 1.25x write rate, which is the default unless a request turns writes off.
- Our assumption: For Gemini 3.5 Flash-Lite we model implicit caching only, with a 5-minute lifetime because Google promises none. Explicit caching is also available but adds a storage fee of $1.00 per 1M tokens per hour, which the engine does not model.

## Mistral
- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Prompt caching: write $0.7 / read $0.07 per 1M tokens (Mistral Large 4, 5-minute lifetime) — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral 5 Flash: input $0.21 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Prompt caching: write $0.21 / read $0.025 per 1M tokens (Mistral 5 Flash, 5-minute lifetime) — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral 5 Nano: input $0.105 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Prompt caching: write $0.105 / read $0.0125 per 1M tokens (Mistral 5 Nano, 5-minute lifetime) — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Batch: 50% off input and output — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-22
- Caching rules (minimum length, lifetime): https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-22
- Our assumption: Mistral does not publish a cache lifetime; we use 5 minutes.

## DeepSeek
- DeepSeek V4 Pro (off-peak): input $0.66 / output $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- Prompt caching: write $0.66 / read $0.022 per 1M tokens (DeepSeek V4 Pro (off-peak), 2-hour lifetime) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- DeepSeek V4 Pro (peak): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- Prompt caching: write $1.32 / read $0.044 per 1M tokens (DeepSeek V4 Pro (peak), 2-hour lifetime) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- DeepSeek V4.1 Flash (off-peak): input $0.15 / output $0.6 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- Prompt caching: write $0.15 / read $0.003 per 1M tokens (DeepSeek V4.1 Flash (off-peak), 2-hour lifetime) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- DeepSeek V4.1 Flash (peak): input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- Prompt caching: write $0.3 / read $0.006 per 1M tokens (DeepSeek V4.1 Flash (peak), 2-hour lifetime) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- Batch: No batch price is published. Off-peak hours are half price instead. — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- Caching rules (minimum length, lifetime): https://api-docs.deepseek.com/guides/kv_cache — checked 2026-12-22
- Our assumption: DeepSeek says entries last a few hours to a few days and gives no minimum; we use 2 hours and 1,024 tokens.

## Groq (open-weight)
- GPT-OSS 120B: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-22
- Prompt caching: write $0.33 / read $0.17 per 1M tokens (GPT-OSS 120B, 2-hour lifetime) — https://console.groq.com/docs/models — checked 2026-12-22
- GPT-OSS 20B: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-22
- Prompt caching: write $0.17 / read $0.09 per 1M tokens (GPT-OSS 20B, 2-hour lifetime) — https://console.groq.com/docs/models — checked 2026-12-22
- Batch: 50% off input and output — https://console.groq.com/docs/batch — checked 2026-12-22
- Caching rules (minimum length, lifetime): https://console.groq.com/docs/prompt-caching — checked 2026-12-22
- Our assumption: Groq gives a minimum of 128 to 1,024 tokens depending on the model; we use 1,024.

## Together AI (open-weight)
- Kimi K3.1 Pro: input $2 / output $10 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-22
- Prompt caching: write $2 / read $0.2 per 1M tokens (Kimi K3.1 Pro, 1-hour lifetime) — https://docs.together.ai/docs/serverless/models — checked 2026-12-22
- GLM-5.3 Flash: input $0.15 / output $0.5 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-22
- Prompt caching: write $0.15 / read $0.03 per 1M tokens (GLM-5.3 Flash, 1-hour lifetime) — https://docs.together.ai/docs/serverless/models — checked 2026-12-22
- Batch: Batch runs at standard rates except for two audio models. — https://docs.together.ai/docs/batch-inference — checked 2026-12-22
- Caching rules (minimum length, lifetime): https://docs.together.ai/docs/prompt-caching — checked 2026-12-22
- Our assumption: Together says the minimum varies by model; we use 1,024 tokens.

## How DeepSeek prices are used
DeepSeek charges double during peak hours: weekdays 01:00-04:00 and 06:00-10:00 UTC, except Chinese public holidays. That is at most 20.8% of the week. The engine uses the published off-peak rate for the main figures. Whenever DeepSeek is involved, it also shows a second set of figures with all DeepSeek traffic at the peak rate. The two rates are never averaged.

## How Gemini caching works
Read from https://ai.google.dev/gemini-api/docs/caching and the pricing page, checked 2026-12-22.

| | Implicit caching | Explicit caching |
|---|---|---|
| Models in our catalog | Gemini 4 (Carbon, Neon, Helium, Hydrogen) and Gemini 3.5 Flash-Lite | Gemini 3.5 Flash-Lite only. Gemini 4 does not support it |
| Setup | On by default | You create a cache object and choose its lifetime |
| Storage fee | None | $1.00 per 1M tokens per hour |
| In the engine | Yes | No |

**Gemini 4 until 2027-01-11:** cache writes cost nothing extra, cached reads are 95% off, and Google promises no cache lifetime.

**Gemini 4 from 2027-01-12:** live cache writes cost 1.25x the input price and entries last at least 5 minutes by default. Reads stay 95% off. A request can turn writes off. Batch jobs keep free writes "for now".

The engine picks the rules from the report date and shows the announced ones as a separate scenario until they start. Gemini 4 also bills the last 2,050 tokens of every request at the full input price.

Google's pages differ on cached reads in batch. The batch guide says the standard cached rate applies, while the pricing page lists a cached rate at half that. We follow the pricing page because it gives a price per model.

## Llama
The brief suggests Llama on Groq or Together as an example. On the check date Groq listed Llama as "Contact Sales" and Together's serverless price list did not include it, so there was no official per-token price to cite. We use other open-weight models hosted by the same two providers.
