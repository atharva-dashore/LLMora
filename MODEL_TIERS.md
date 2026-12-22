# Model tiers

<!-- Generated from src/catalog by `npm run docs:generate`. Edit the data, not this file. -->

Tier 1 = frontier, 2 = strong, 3 = capable, - = not recommended for that task. "Must stay frontier" allows tier 1, "good enough is fine" allows tiers 1-2, and "cheapest that works" allows tiers 1-3.

## Tiers per task

| Model | chat | classification | summarisation | code | rag | agentic |
|---|---|---|---|---|---|---|
| Claude Fable 5.2 | 1 | 1 | 1 | 1 | 1 | 1 |
| Claude Opus 5.6 | 1 | 1 | 1 | 1 | 1 | 1 |
| Claude Sonnet 5.6 | 1 | 1 | 1 | 1 | 1 | 1 |
| Claude Haiku 5.5 | 2 | 2 | 2 | 3 | 2 | - |
| GPT-6.3 Astra | 1 | 1 | 1 | 1 | 1 | 1 |
| GPT-6.2 Sol | 1 | 1 | 1 | 1 | 1 | 1 |
| GPT-6.1 Terra | 2 | 2 | 2 | 2 | 2 | 2 |
| GPT-6 Luna | 3 | 2 | - | - | - | - |
| Gemini Carbon | 1 | 1 | 1 | 1 | 1 | 1 |
| Gemini Neon | 1 | 1 | 1 | 1 | 1 | 1 |
| Gemini Helium | 2 | 2 | 2 | 2 | 2 | 2 |
| Gemini Hydrogen | 2 | 2 | 2 | 2 | 2 | 2 |
| Gemini 3.5 Flash-Lite | - | 3 | - | - | - | - |
| Mistral Large 4 | 2 | 2 | 2 | 3 | 2 | 3 |
| Mistral 5 Flash | 2 | 2 | 2 | 3 | 2 | 2 |
| Mistral 5 Nano | 2 | 2 | 2 | 3 | 2 | 3 |
| DeepSeek V4 Pro | - | 3 | - | - | - | - |
| DeepSeek V4.1 Flash | 2 | 2 | 2 | 3 | 2 | 2 |
| Kimi K3.1 Pro | 2 | 2 | 2 | 2 | 2 | 2 |
| GLM-5.3 Flash | 3 | 3 | 3 | - | 3 | 3 |
| GPT-OSS 120B | - | 3 | - | - | - | - |
| GPT-OSS 20B | - | 3 | - | - | - | - |

## How a tier is decided
Tiers are calculated from published scores in `src/catalog/tiers.ts`. Nobody sets them by hand.

| Task | Score used | Tier 1 from | Tier 2 from | Tier 3 from |
|---|---|---|---|---|
| chat | AA-Briefcase | 1450 | 1150 | 1000 |
| classification | AA-Briefcase | 1450 | 1050 | 600 |
| summarisation | AA-Briefcase | 1450 | 1150 | 1000 |
| code | mean of Terminal-Bench 4.1 and FrontierCode 2.0 | 0.45 | 0.28 | 0.12 |
| rag | AA-Briefcase | 1450 | 1150 | 1000 |
| agentic | mean of AutomationBench-AA and Terminal-Bench 4.1 | 0.58 | 0.4 | 0.25 |

Then these adjustments apply, in order:
1. If only high or max effort scores are published, the model drops one tier. Other models are compared at medium effort, so this avoids flattering it.
2. Tier 1 also needs an overall Intelligence Index of at least 45.
3. For summarisation and RAG, a non-hallucination rate below 0.25 drops one tier.
4. An IFBench score of at least 0.6 is enough for tier 3 classification.

## Scores behind the tiers
All scores are from Artificial Analysis, read on 2026-12-22: https://artificialanalysis.ai/leaderboards/models

| Model | Effort tested | Intelligence Index | AA-Briefcase | Non-hallucination | AutomationBench-AA | Terminal-Bench 4.1 | FrontierCode 2.0 | IFBench |
|---|---|---|---|---|---|---|---|---|
| Claude Fable 5.2 | medium | 53.5 | 1615 | 0.415 | 0.634 | 0.545 | 0.413 | n/a |
| Claude Opus 5.6 | medium | 58.9 | 1646 | 0.648 | 0.821 | 0.662 | 0.529 | n/a |
| Claude Sonnet 5.6 | medium | 49.1 | 1496 | 0.573 | 0.741 | 0.52 | 0.482 | n/a |
| Claude Haiku 5.5 | medium | 22.1 | 1361 | 0.596 | 0.282 | 0.152 | 0.161 | n/a |
| GPT-6.3 Astra | medium | 53.7 | 1486 | 0.5 | 0.713 | 0.606 | 0.448 | n/a |
| GPT-6.2 Sol | medium | 47.9 | 1491 | 0.389 | 0.647 | 0.535 | 0.414 | n/a |
| GPT-6.1 Terra | medium | 33.7 | 1193 | 0.604 | 0.568 | 0.318 | 0.345 | n/a |
| GPT-6 Luna | medium | 16.3 | 1096 | 0.147 | 0.354 | 0.025 | 0.128 | n/a |
| Gemini Carbon | medium | 53.4 | 1602 | 0.958 | 0.767 | 0.616 | 0.395 | n/a |
| Gemini Neon | medium | 50.5 | 1514 | 0.838 | 0.784 | 0.551 | 0.369 | n/a |
| Gemini Helium | medium | 39.9 | 1518 | 0.801 | 0.698 | 0.394 | 0.238 | n/a |
| Gemini Hydrogen | medium | 36 | 1296 | 0.875 | 0.687 | 0.283 | 0.315 | n/a |
| Gemini 3.5 Flash-Lite | default | n/a | 659 | 0.733 | 0.341 | 0.01 | 0.06 | n/a |
| Mistral Large 4 | medium | n/a | 1185 | 0.752 | 0.435 | 0.227 | 0.133 | n/a |
| Mistral 5 Flash | max | 36.7 | 1673 | 0.549 | 0.793 | 0.444 | 0.249 | n/a |
| Mistral 5 Nano | max | 33.3 | 1590 | 0.824 | 0.752 | 0.328 | 0.282 | n/a |
| DeepSeek V4 Pro | high | n/a | 1147 | 0.059 | 0.39 | 0.061 | 0.167 | n/a |
| DeepSeek V4.1 Flash | high | 35.6 | 1621 | 0.403 | 0.744 | 0.525 | 0.269 | n/a |
| Kimi K3.1 Pro | max | 43.1 | 1662 | 0.627 | 0.732 | 0.682 | 0.255 | n/a |
| GLM-5.3 Flash | max | 25.9 | 1443 | 0.617 | 0.54 | 0.328 | 0.172 | n/a |
| GPT-OSS 120B | high | n/a | 0 | 0.131 | 0 | 0 | 0 | 0.69 |
| GPT-OSS 20B | high | n/a | 0 | n/a | n/a | 0 | n/a | 0.651 |

Benchmark pages:
- Intelligence Index: https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index
- AA-Briefcase (business knowledge work and writing): https://artificialanalysis.ai/evaluations/aa-briefcase
- AA-Omniscience (non-hallucination): https://artificialanalysis.ai/evaluations/omniscience
- AutomationBench-AA (tool use): https://artificialanalysis.ai/evaluations/automationbench-aa
- Terminal-Bench 4.1 (agentic coding): https://artificialanalysis.ai/evaluations/terminalbench-4-1
- FrontierCode 2.0 (coding): https://artificialanalysis.ai/evaluations/frontiercode-2-0
- IFBench (instruction following): https://artificialanalysis.ai/evaluations/ifbench

## Why these cut-offs
The cut-offs are our judgment. We looked for gaps in the scores that separate groups of models, then checked that each group made sense for the task.

- **Tier 1** marks the group that scores with the leading models. The extra Intelligence Index rule stops one strong score from making a model "frontier".
- **Tier 2** marks models clearly behind that group but well ahead of the weakest ones.
- **Tier 3** marks the lowest score we would suggest testing at all. Below it, a model is not recommended.
- **Classification has lower cut-offs** because picking a label is easier than writing a good answer.
- **Code and agentic work average two benchmarks**, so one unusual result matters less.
- **RAG and summarisation add a non-hallucination check**, because invented facts do the most harm there.

This table shows the closest raw score on each side of a cut-off, before the adjustments above. Where the two are close, the tier is a close call.

| Task | Tier | Cut-off | Lowest score that passes | Highest score that misses |
|---|---|---|---|---|
| chat | 1 | 1450 | GPT-6.3 Astra (1486) | GLM-5.3 Flash (1443) |
| chat | 2 | 1150 | Mistral Large 4 (1185) | DeepSeek V4 Pro (1147) |
| chat | 3 | 1000 | GPT-6 Luna (1096) | Gemini 3.5 Flash-Lite (659) |
| classification | 1 | 1450 | GPT-6.3 Astra (1486) | GLM-5.3 Flash (1443) |
| classification | 2 | 1050 | GPT-6 Luna (1096) | Gemini 3.5 Flash-Lite (659) |
| classification | 3 | 600 | Gemini 3.5 Flash-Lite (659) | GPT-OSS 120B (0) |
| summarisation | 1 | 1450 | GPT-6.3 Astra (1486) | GLM-5.3 Flash (1443) |
| summarisation | 2 | 1150 | Mistral Large 4 (1185) | DeepSeek V4 Pro (1147) |
| summarisation | 3 | 1000 | GPT-6 Luna (1096) | Gemini 3.5 Flash-Lite (659) |
| code | 1 | 0.45 | Gemini Neon (0.46) | DeepSeek V4.1 Flash (0.397) |
| code | 2 | 0.28 | Gemini Hydrogen (0.299) | GLM-5.3 Flash (0.25) |
| code | 3 | 0.12 | Claude Haiku 5.5 (0.157) | DeepSeek V4 Pro (0.114) |
| rag | 1 | 1450 | GPT-6.3 Astra (1486) | GLM-5.3 Flash (1443) |
| rag | 2 | 1150 | Mistral Large 4 (1185) | DeepSeek V4 Pro (1147) |
| rag | 3 | 1000 | GPT-6 Luna (1096) | Gemini 3.5 Flash-Lite (659) |
| agentic | 1 | 0.58 | Claude Fable 5.2 (0.59) | Gemini Helium (0.546) |
| agentic | 2 | 0.4 | GLM-5.3 Flash (0.434) | Mistral Large 4 (0.331) |
| agentic | 3 | 0.25 | Mistral Large 4 (0.331) | DeepSeek V4 Pro (0.226) |

## Limitations
**Benchmark scores are evidence, not proof that a model suits a specific task.** A tier is a shortlist to test on your own prompts.

- **No benchmark here measures chat, summarisation, RAG or classification directly.** AA-Briefcase, a business knowledge-work test, stands in for all four.
- **Effort levels differ.** Some models were only published at high or max effort. Dropping them one tier is a rough correction, not a measured one. Running them at lower effort could give weaker results than their tier suggests.
- **Close calls can flip.** A small score change could move a model near a cut-off by one tier.
- **One source.** Using one benchmarker keeps scores comparable, but its bias becomes ours.
- **Missing scores.** A missing non-hallucination score is not penalised. A missing Intelligence Index keeps a model out of tier 1.
- **GPT-OSS models** score 0 on AA-Briefcase, so their tier 3 for classification rests on IFBench alone.
- **Not measured at all:** speed, tone, languages other than English, safety behaviour and your own data.
- **Scores age.** They were read on one day, and providers update models without changing the name.
- **Legacy models** (such as GPT-4o) are not tiered, because we never recommend moving to them.
