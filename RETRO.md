# Retro

> **Not written yet.** Atharva answers these on Day 6. 150-400 words each.

1. The hardest bug, and how it was found
2. A decision reversed during the week
3. How the intake prompt evolved
4. How AI coding tools were used, what they were not trusted with, and one time they were wrong
5. Self-rating from 1 to 10 on discipline, code quality, design sense, problem-solving and product thinking

## Facts to draw on
- Day 1: Claude Code wrote the first version of the catalog, engine and tests. Its first tier rules marked models tested only at max effort down twice. A trial run of the engine exposed it.
- Day 1: Claude Code first applied Gemini's January 2027 write charge early, and to batch jobs, which Google exempts. Atharva's review asked for a recheck against Google's docs, which exposed it.
- Day 1: decision reversed after review. The engine hid savings under 10% or $20 a month; it now shows them with a low-impact label.
- Day 1: an early routing test accepted either outcome, so it proved little. It was replaced with a strict one.
- Day 2: "between 20k and 30k chats a month" broke the first prompt. It returned 20,000 with no mark. The fix took two tries (see PROMPTS.md).
- Day 2: Claude Code fixed the prompt rule for repeated text and broke the rule for prompt length. Running the same descriptions again exposed it.
- Day 2: Claude Code's table setup script passed type-check but crashed on its first real run.
- Day 2: the backup model changed from Mistral 5 Flash to GLM-5.3 Flash after live calls took 15 and 24 seconds.
- Day 3: Claude Code's first preview image was misaligned, half empty and rebuilt on every request. Looking at the real picture exposed it.
- Day 3: decision made with research. The routing shares were checked against two papers, which supported the chat value but did not measure most other tasks.
- Day 4: decision reversed. Claude Code's first full design, flat yellow with black type, passed every automated check, but Atharva rejected it as generic and gave a reference site. It was replaced the same day.
- Day 4: Claude Code's first form layout squeezed the quality choices into three lines, and the page did not scroll to the results. Tests passed; looking at it in the browser exposed both.
