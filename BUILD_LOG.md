# Build log

## Day 1 -- 2026-12-22
**Hours worked:** 3
**Shipped today:** Project setup with lint, type-check, tests and a CI workflow. Catalog of 27 models from 7 providers with prices from official pages. Quality tiers calculated from published benchmarks. Cost engine with downgrade, routing, caching, batch and the separate Meterline discount. 40 passing tests. Proposed database schema, reviewed but not applied. After a review: small savings are labelled instead of hidden, DeepSeek peak and off-peak rates are shown separately, Gemini caching follows the rules in force on the report date, and the assumed cache hit rate is configurable, disclosed and shown as scenarios.
**Learned:** Llama no longer has a public per-token price on Groq or Together, so other open-weight models represent that group. OpenAI shuts down GPT-4o and GPT-4.1 on 2027-01-14. Gemini 4 starts charging for cache writes on 2027-01-12.
**Stuck on:** The first tier rules marked some models down twice; fixed by changing the order of the rules. The first Gemini version charged for cache writes too early, and also in batch jobs, where Google keeps them free. The LMArena leaderboard blocks automated access, so tiers rest on Artificial Analysis.
**Tomorrow:** Workload form, basic results view, AI intake with validation and fallback, rate limits and spend cap.

Assumptions made on Day 1:
- The first deploy is postponed to a later day.
- DeepSeek's main figures use its off-peak rate, with peak hours as a separate scenario.
- Gemini 4 caching uses today's rules, with the January 2027 change as a separate scenario.
- DeepSeek sells only two models, so it has no mid-tier entry.
- Cache lifetimes or minimums that providers don't publish use cautious values, listed in PRICING_SOURCES.md.

## Day 2 -- 2026-12-23
**Hours worked:** 3
**Shipped today:** Workload form with several lines, clear errors and saving in the browser. Results view with headline numbers, a savings chart, a one-sentence reason and up to three model options per workload. AI intake that turns a description into form fields, marks guessed values and falls back to the form. Rate limits, a $3 daily spend cap and PROMPTS.md. A second Meterline comparison for teams that keep their current models. 75 passing tests. The intake was tested with a live model and the hosted database. The form and results were started late on 22 December.
**Learned:** Once a workload moves to a small model, little is left for Meterline's 20% discount to act on. Some providers listed as zero-retention can still keep text for safety review.
**Stuck on:** Fixing one prompt rule broke another, which only showed up when the same descriptions were run again. The first backup model was too slow for our time limit. The table setup script failed on its first real run and was fixed.
**Tomorrow:** Saved reports and share page, preview image, lead form and email, after fixing the privacy gaps in the database schema.

Assumptions made on Day 2:
- A month has 30 days, so a nightly job runs 30 times.
- "A nightly job that tags 200k tickets" means 200k each night. It is marked as guessed.
- Lengths described only in words use fixed estimates, listed in Pipelines.md.
- If a description names one model, its other jobs use the same one. This is marked as guessed.
- The daily spend cap is $3, to stay clearly under the $5 limit.
- A free model is tried first during development. Paid credit is added before the deploy.

## Day 3 -- 2026-12-24
**Hours worked:** 3
**Shipped today:** Saved reports with a public page and a preview image that shows the savings. Sharing works without an email. Lead form with a price-drop signup for small bills and a Meterline call request for large ones. Report email with a delete link. Database tables with a limited account that can't read emails. Rate limits and daily email limits. Routing shares checked against two published papers. 96 passing tests.
**Learned:** Research supports sending half of chat requests to a small model, but does not measure most of our other tasks.
**Stuck on:** The first preview image was misaligned, half empty and rebuilt on every request; it was redesigned and is now cached. Email can only reach my own address until a domain is verified.
**Tomorrow:** Landing page, first deploy, mobile, accessibility and Lighthouse checks, and the business documents.

Assumptions made on Day 3:
- "Email and company stripped" also covers workload names, because people type company names there.
- Sharing a report needs no email. The brief asks for the email only to receive the report.
- Asking for a call counts as permission to be contacted. Asking for the report does not.
- Leads are kept for 12 months.
- Public reports are not listed in search engines.

## Day 4 -- 2026-12-25
**Hours worked:** 2
**Shipped today:** One design for the whole site, based on light that falls as the bill does. Landing page with a working calculator in the hero, real prices, labelled mock quotes and a FAQ. Redesigned form with a running total, results, share page and preview image. Security headers. LANDING_COPY, GTM, UNIT_ECONOMICS, METRICS and Design documents, and the 10,000-reports section. Lighthouse on mobile, on a local server: 100 for performance, accessibility and best practices on the landing, form and share pages.
**Learned:** A report that saves a customer 90% can remove most of what Meterline would earn from them. The remaining bill is a better sign of a good customer than the saving.
**Stuck on:** The first complete design, flat yellow with black type, looked generic, so it was replaced the same day using tasteskill.dev as a reference. Also, the first version of the form squeezed the quality choices into three lines, and the page did not scroll to the results after calculating. Both were fixed after looking at it in the browser.
**Tomorrow:** First deploy, checks on the live site, screenshots and the demo video.

Assumptions made on Day 4:
- The brief asks for mocked social proof, so the quotes are invented and labelled that way on the page.
- The landing page and the form are separate pages, so the landing page can be cached and stay fast.
- Meterline buys capacity at 70% of list price. All other business assumptions are in UNIT_ECONOMICS.md.

## Day 5 -- 2026-12-26
**Hours worked:** 3
**Shipped today:** First deploy on Vercel, with the live URL, deploy steps and screenshots in the README. Tested the whole flow on the live site: description to form in 4.3 seconds, results, public report, preview image, report email and delete link. No secrets are in the browser code.
**Learned:** A deploy can look fine with features missing. The app hides the AI intake and saving when their settings are absent, so only checking the live form page showed they were off.
**Stuck on:** The first deploy had no environment variables, so three features were off until they were added. Lighthouse on mobile varies with the computer: on a laptop on battery, the live landing page scored 83, 84 and 89 for performance and the form 85 and 87. Accessibility and best practices were 100. I also tried a glass style with animations and dropped it, because I preferred the simpler design.
**Tomorrow:** Demo video, customer conversations, retro, final checks and submission.

## Day 6 -- 2026-12-27
**Hours worked:** 2
**Shipped today:** Fixed the description box, where typed text was white on white. Animations for the opening, results, charts, switches, questions and cards. Demo video, retro and final document checks. PageSpeed Insights showed 100 on mobile and desktop.
**Learned:** Automated tests can type into a field and pass even when a person cannot read what they typed. I found this by using the site.
**Stuck on:** The description box is a white card inside a dark section, and a style for dark sections made its text white. I did not manage to hold any of the three customer conversations.
**Tomorrow:** Nothing planned. Submission is today.
