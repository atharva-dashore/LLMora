# Retro

## 1. The hardest bug, and how I found it
The hardest bug was in the AI intake. I am counting it as one bug, although it kept coming back in a new form.

A visitor writes something like "between 20k and 30k chats a month, with a long system prompt". The first prompt returned 20,000 requests and did not mark the number as a guess. That is worse than a crash, because the form looks complete and the bill is simply wrong. Every automated test passed, since those tests never call a real model.

It appeared only when we ran real descriptions through a live model on Day 2 and compared each field with the text. The first fix, a rule for ranges, corrected the number to 30,000 but still did not mark it. The instruction had to be repeated beside the output field that holds the guesses.

The harder part was a side effect. "Long system prompt" was being read as only partly repeated, which understated the caching saving. Fixing that rule made the model stop treating the prompt as long, so its estimate fell from 4,000 tokens to 1,500. One correct change had broken another answer. We saw it only because the same descriptions were run again after every edit.

There are now two protections. The size rule has its own example, and the code checks the model's work: a number that does not appear in the description is marked as guessed, even if the model says it was stated.

The lesson is that a prompt has no compiler. After changing one line, I have to test everything again, not only the sentence I was fixing.

## 2. A decision I reversed
I reversed the design of the landing page, twice.

The first complete version was a typical landing page: flat yellow, black type and the usual sections in the usual order. It passed every automated check. I rejected it because it felt generic. It looked like any other tool, and nothing in it said "your bill can fall". I gave a reference site, and the page was rebuilt the same day around one idea: columns of light that get shorter as the bill does. A working calculator went into the hero, so a visitor sees a real result before reading anything.

Then I went the other way and asked for more: glass cards, an iOS-style liquid glass effect and heavy animations. I liked the first glass version. When the full version was ready, I did not like it at all. The effects competed with the numbers, and the numbers are the product. I had everything reverted to the last version on GitHub, which was already stable.

On the last day I added animation back, but with a rule: it must show something happening. The amount counts down from today's bill, the bars draw in the order the savings are applied, and cards rise once as they come into view. People who turn on reduced motion see none of it.

The reversal cost some hours of a short week. Next time I would ask for one card or one section as a sample before changing the whole site. I also learned the value of pushing a stable version first, because going back was then a small step and not a rescue.

## 3. How the intake prompt evolved
The prompt began with one firm limit: the model only turns words into form fields. It never calculates a cost or recommends a model. That part never changed.

The first version had an output schema and a list of allowed models and tasks. Live tests on Day 2, with 15 descriptions, showed where it was weak:

- **Ranges.** "Between 20k and 30k" became 20,000 with no mark. It now takes the higher number and marks it as guessed.
- **Vague sizes.** "Long system prompt" was read in different ways. The prompt now names that phrase and gives sizes their own example.
- **A second job with no model.** The model left it empty. It now uses the one model named in the text, marked as guessed.
- **Time periods.** The model reports the number and the period, and our code does the monthly multiplication. "A nightly job that tags 200k tickets" is read as 200k each night and marked, because it could also mean the total.

The biggest change was to trust the model less. At first it decided which values were guesses. Now the code also compares every number with the description and marks those that are missing. A reply with the wrong shape, an invented model or an impossible number is rejected, and the visitor gets the manual form.

The choice of model changed too. Mistral 5 Flash gave correct answers as a backup but took 15 and 24 seconds, over our 20-second limit. GPT-OSS 20B was fast, but claimed that quality "must stay frontier" when the text did not say so. GLM-5.3 Flash became the backup.

The full prompt and the failed attempts are in PROMPTS.md.

## 4. How I used AI coding tools
I used Claude Code for the coding and building of this app. It wrote the code, the tests and the first drafts of most documents, including the first draft of this retro from my notes and the build log.

I did not trust it with the final say on architecture, design and layout, the system as a whole, or any major step in the codebase. It could suggest, but it had to ask before making a decision, creating a commit or pushing. I also did not treat it as the product builder. I decided what to ship, what to reject and when something was good enough. For example, I held back the database schema on Day 1 until its privacy, consent and deletion gaps were fixed. I also asked it never to assume that caching is active or guaranteed, which is why the report states its assumed hit rate and shows other scenarios.

**One time it was wrong:** on Day 1 it applied Google's new Gemini cache-write charge immediately, although that charge starts on 12 January 2027. It also applied it to batch jobs, which Google exempts. The code ran and the numbers looked reasonable. I asked for a recheck against Google's own documentation during my review, and that exposed it. The engine now follows the rules in force on the report date.

It was wrong in more visible ways too. On the last day I typed into the description box and saw nothing, because the text was white on white. All 96 tests were passing at that moment.

My conclusion is that it is fast at building and weak at noticing. It needs someone who uses the product and checks the source.

## 5. Self-rating: 8.8 out of 10
This is one rating across discipline, code quality, design sense, problem-solving and product thinking.

- **Product thinking** is where I am most confident. The result is free to see without a login or email, small savings are shown honestly, and Meterline's offer is kept apart from the visitor's own savings.
- **Design sense:** I rejected a design that passed every check because it was generic, and later rejected my own idea when it did not work.
- **Problem-solving:** when the numbers or the AI intake looked wrong, we went back to the provider's documentation or to real descriptions, not to a quick patch.
- **Code quality:** the cost engine is separate from the pages and the AI, and 96 tests cover the project. Much of the code was written by Claude Code under my review, so I rate my direction of it here, not my typing.
- **Discipline** is my weakest area, and it is why this is not a 10. Problems in my personal life took time and focus this week. My working days were short, at two to three hours each, and important work was left too late.

The clearest result is the customer conversations. I did not manage to hold even one, and the brief asked for three. I kept that task apart from the building plan, and it kept moving to the next day. Talking to people who pay for LLM APIs would have tested my assumptions better than any amount of polish.

If I did this again, I would contact people on Day 1, before writing any code.
