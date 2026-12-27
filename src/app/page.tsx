import type { CSSProperties } from "react";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { LightBars } from "@/components/LightBars";
import { LiveHero } from "@/components/LiveHero";
import { SavingsSteps } from "@/components/SavingsSteps";
import { ShareCard } from "@/components/ShareCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { MODELS } from "@/catalog/models";
import { PRICES_CHECKED_ON, PROVIDERS } from "@/catalog/providers";
import { analyzeWorkload } from "@/engine/analyze";
import type { LineReport } from "@/engine/types";
import { formatDate, formatUsd } from "@/lib/format";
import { LINKS } from "@/lib/links";
import { EXAMPLE_DRAFT, parseDraft } from "@/workload/draft";
import { Seen } from "@/components/Seen";

/** Rebuilt daily, because some prices change on announced dates. */
export const revalidate = 86400;

const price = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const QUOTES = [
  { text: "We were caching the wrong model. Now I read the reason before I argue with the number.", who: "Engineering lead, support software" },
  { text: "It told us to change nothing. That is why I trusted it for the next project.", who: "Founder, two-person startup" },
];

const QUESTIONS = [
  {
    question: "Is my data stored?",
    answer:
      "The form stays in your browser. If you describe your workload in words, an AI provider that keeps no prompts reads it, and we don't save it. Sharing or emailing a report saves the report without workload names. Your email is stored separately for up to 12 months, and our email has a link to delete it.",
  },
  {
    question: "How accurate is this?",
    answer:
      "The prices are list prices from each provider's own page. The savings are estimates: token counts differ between providers, and we estimate how often a cached prompt is reused. Every report lists its assumptions and shows what changes if they are wrong.",
  },
  {
    question: "How do you know a cheaper model is good enough?",
    answer:
      "We place models in quality groups using public benchmark scores and fixed rules you can read. A benchmark is not your product, so test the suggested model on your own prompts before you switch.",
  },
  {
    question: "Do I need an account?",
    answer: "No. You see the full result without a login or an email. We ask for an email only if you want the report sent to you.",
  },
  {
    question: "What does Meterline get out of this?",
    answer:
      "Meterline sells LLM capacity at a discount for a commitment. We show that offer apart from your savings and never add it to them. If your bill is already low, we don't pitch it.",
  },
];

export default function LandingPage() {
  const asOf = new Date().toISOString().slice(0, 10);
  const example = parseDraft(EXAMPLE_DRAFT);
  if (!example.ok) throw new Error("The example workload is not valid");
  const report = analyzeWorkload(example.workload, { asOf, peak: false });
  const [bot, tagging] = report.lines;
  const listed = MODELS.filter((model) => model.role === "flagship" || model.role === "small").sort(
    (a, b) => b.prices.output - a.prices.output,
  );
  const highest = listed[0]!.prices.output;

  return (
    <>
      <SiteHeader />
      <main id="main">
        <LiveHero asOf={asOf}>
          <div className="wrap pt-32 text-center sm:pt-36">
            <h1 className="rise mx-auto max-w-4xl text-[2.9rem] sm:text-7xl lg:text-[5.5rem]">Find out what your LLM bill should be</h1>
            <p className="appear mx-auto mt-6 max-w-xl text-lg text-[#dcebe2] sm:text-xl" style={{ "--delay": "70ms" } as CSSProperties}>
              See what you pay today, the cheaper setup that still meets your quality needs, and the reason for every change.
            </p>
            <div className="appear mt-8 flex flex-wrap justify-center gap-3" style={{ "--delay": "130ms" } as CSSProperties}>
              <Link href="/check" className="button min-h-13 px-6 text-lg">Check my bill <Arrow /></Link>
              <a href="#how" className="button button-glass min-h-13 px-6 text-lg">See an example</a>
            </div>
            <p className="appear mt-4 text-[#dcebe2]" style={{ "--delay": "180ms" } as CSSProperties}>Free. No login, no email.</p>
          </div>
        </LiveHero>

        <section id="how" className="wrap pt-24 lg:pt-32">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-4xl sm:text-6xl">How {formatUsd(report.currentMonthly)} becomes {formatUsd(report.optimisedMonthly)}</h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">
              One example team has a support bot with 40,000 chats a month and a nightly job that tags 200,000 tickets. Both run on GPT-4o.
            </p>
          </div>
          <div className="mt-14 grid gap-5 lg:grid-cols-12">
            {bot && <ModelCard line={bot} />}
            <CachingCard />
            {tagging && <BatchCard requests={tagging.line.requestsPerMonth} />}
            <article className="sheet appear p-6 sm:p-9 lg:col-span-7">
              <Seen />
              <h3 className="text-2xl sm:text-3xl">Every step counted once</h3>
              <p className="mt-3 mb-8 max-w-prose text-muted">Each step only counts what the last one left, so no dollar is saved twice.</p>
              <SavingsSteps report={report} />
            </article>
          </div>
        </section>

        <section id="prices" className="wrap pt-28 lg:pt-36">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-4xl sm:text-6xl">{MODELS.length} models, each price with a source</h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">
              Checked on {formatDate(PRICES_CHECKED_ON)} on the provider&apos;s own page. Read <a className="link text-ink" href={LINKS.priceSources}>every source</a> and{" "}
              <a className="link text-ink" href={LINKS.tierRules}>how we judge quality</a>.
            </p>
          </div>
          <div className="sheet appear mt-14 p-5 sm:p-9">
            <Seen />
            <table className="w-full text-left">
              <thead className="text-sm text-muted">
                <tr>
                  <th scope="col" className="pb-3 font-medium">Largest and smallest models</th>
                  <th scope="col" className="hidden pb-3 font-medium md:table-cell"><span className="sr-only">Output price compared</span></th>
                  <th scope="col" className="pb-3 pl-3 text-right font-medium">Input <span className="hidden sm:inline">per 1M tokens</span></th>
                  <th scope="col" className="pb-3 pl-3 text-right font-medium">Output <span className="hidden sm:inline">per 1M tokens</span></th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {listed.map((model, index) => (
                  <tr key={model.id} className="border-t border-line">
                    <th scope="row" className="py-3 font-semibold">
                      {model.name}
                      <span className="block text-sm font-normal text-muted">{PROVIDERS[model.provider].name}</span>
                    </th>
                    <td className="hidden w-2/5 md:table-cell">
                      <span aria-hidden="true" className="draw block h-5 min-w-1.5 rounded-md bg-linear-to-r from-[#1d9a5f] to-[#a5e05c]" style={{ width: `${(model.prices.output / highest) * 100}%`, "--i": index } as CSSProperties} />
                    </td>
                    <td className="py-3 pl-3 text-right font-mono text-[0.95rem]">{price.format(model.prices.input)}</td>
                    <td className="py-3 pl-3 text-right font-mono text-[0.95rem]">{price.format(model.prices.output)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-5 text-sm text-muted">Prices are per 1 million tokens. The calculator also has the mid-size and older models.</p>
          </div>
        </section>

        <section className="wrap pt-28 lg:pt-36">
          <div className="on-night appear grid items-center gap-10 rounded-[2.25rem] bg-night p-6 text-white sm:p-12 lg:grid-cols-[2fr_3fr] lg:gap-14">
            <Seen />
            <div>
              <h2 className="text-4xl sm:text-5xl">A report your team can check</h2>
              <p className="mt-5 text-lg text-[#b9c9c0]">
                Share it with one link. Models, volumes and savings stay in, and workload names stay out. If there is nothing worth changing, the report says that instead.
              </p>
            </div>
            <ShareCard report={report} />
          </div>
        </section>

        <section className="wrap pt-28 lg:pt-36" aria-labelledby="quotes">
          <div className="text-center">
            <h2 id="quotes" className="text-4xl sm:text-6xl">What users might say</h2>
            <p className="mt-5 text-lg text-muted">These are mock quotes written for this assignment, not real customers.</p>
          </div>
          <div className="sheet appear mt-12 grid divide-y divide-line md:grid-cols-2 md:divide-x md:divide-y-0">
            <Seen />
            {QUOTES.map(({ text, who }) => (
              <figure key={who} className="flex flex-col p-7 sm:p-10">
                <blockquote className="mb-8 text-2xl leading-snug font-medium tracking-tight text-pretty">“{text}”</blockquote>
                <figcaption className="mt-auto flex flex-wrap items-center gap-3 text-muted">{who} <span className="tag">Mock quote</span></figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="questions" className="wrap pt-28 pb-28 lg:pt-36 lg:pb-36">
          <h2 className="mx-auto max-w-3xl text-center text-4xl sm:text-6xl">Questions about your data and the numbers</h2>
          <div className="sheet mx-auto mt-12 max-w-4xl px-6 sm:px-9">
            {QUESTIONS.map(({ question, answer }, index) => (
              <details key={question} name="questions" open={index === 0} className="group border-line not-first:border-t">
                <summary className="flex min-h-18 items-center justify-between gap-6 py-4 text-lg font-semibold tracking-tight [&::-webkit-details-marker]:hidden">
                  {question}
                  <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-mint text-leaf">
                    <svg viewBox="0 0 16 16" className="size-3.5 transition-transform duration-200 ease-out group-open:rotate-45" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <path d="M8 2.5v11M2.5 8h11" />
                    </svg>
                  </span>
                </summary>
                <p className="max-w-prose pb-7 text-muted">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="on-night bg-page">
          <div className="relative isolate overflow-hidden rounded-t-[2.25rem] text-white">
            <Seen />
            <div className="absolute inset-0 -z-10 rotate-180">
              <LightBars kept={0} />
            </div>
            <div className="wrap flex min-h-[36rem] flex-col items-center justify-end pt-60 pb-24 text-center">
              <h2 className="max-w-4xl text-5xl sm:text-7xl">Check your bill before the next one arrives</h2>
              <Link href="/check" className="button button-lime mt-9 min-h-13 px-6 text-lg">Check my bill <Arrow /></Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

/** Real options from the engine, for the support bot in the example. */
function ModelCard({ line }: { line: LineReport }) {
  return (
    <article className="sheet appear grid overflow-hidden p-1.5 lg:col-span-7 lg:grid-rows-[1fr_auto]">
      <Seen />
      <div className="relative isolate grid place-items-center overflow-hidden rounded-[1.4rem] px-4 py-10 sm:px-12">
        <div className="absolute inset-0 -z-10"><LightBars kept={0.1} count={14} panel /></div>
        <ul className="w-full max-w-md rounded-2xl bg-surface p-2 tabular-nums shadow-float">
          <li className="flex items-center justify-between gap-4 px-4 py-3 text-muted">
            <span>{line.currentModel.name}</span>
            <s className="struck font-mono text-[0.95rem]">{formatUsd(line.currentCost)}</s>
          </li>
          {line.options.map(({ model, monthlyCost }) => {
            const picked = model.id === line.recommendedModel.id;
            return (
              <li key={model.id} className={`flex items-center justify-between gap-4 rounded-xl px-4 py-3 ${picked ? "bg-mint font-semibold" : ""}`}>
                <span className="flex flex-wrap items-center gap-2">
                  {model.name}
                  {picked && <span className="text-sm text-leaf">Recommended</span>}
                </span>
                <span className="font-mono text-[0.95rem]">{formatUsd(monthlyCost)}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="p-5 sm:p-7">
        <h3 className="text-2xl sm:text-3xl">A model that fits the task</h3>
        <p className="mt-3 max-w-prose text-muted">You say how good the answers must be. We only suggest models in that quality group, and most of the saving comes from here. Test the model on your own prompts first.</p>
      </div>
    </article>
  );
}

/** Each row is one request: the same start every time, then something new. */
function CachingCard() {
  return (
    <article className="sheet appear grid overflow-hidden p-1.5 lg:col-span-5 lg:grid-rows-[1fr_auto]">
      <Seen />
      <div aria-hidden="true" className="flex min-h-72 flex-col justify-center gap-2.5 rounded-[1.4rem] bg-linear-to-br from-[#eaf8d6] to-[#c2ea9d] p-6 sm:p-9">
        {[34, 22, 38, 16, 29, 24].map((unique, index) => (
          <div key={index} className="draw flex h-8 gap-1.5" style={{ "--i": index } as CSSProperties}>
            <span className={`flex w-3/5 items-center rounded-lg px-3 font-mono text-xs ${index === 0 ? "bg-night text-white" : "bg-surface/75 text-leaf shadow-card"}`}>
              {index === 0 ? "full price" : "cached"}
            </span>
            <span className="rounded-lg bg-night" style={{ width: `${unique}%` }} />
          </div>
        ))}
      </div>
      <div className="p-5 sm:p-7">
        <h3 className="text-2xl sm:text-3xl">Repeated prompts cost less</h3>
        <p className="mt-3 text-muted">Your system prompt is the same in every request. Providers charge less for the part they have already read.</p>
      </div>
    </article>
  );
}

function BatchCard({ requests }: { requests: number }) {
  return (
    <article className="sheet appear grid overflow-hidden p-1.5 lg:col-span-5 lg:grid-rows-[1fr_auto]">
      <Seen />
      <div className="relative isolate min-h-72 overflow-hidden rounded-[1.4rem] bg-night p-6 text-white sm:p-9">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(90%_80%_at_50%_115%,#c9f26b_0%,#2a9a5b_34%,transparent_72%)]" />
        <div className="flex h-full flex-col">
          <p className="text-6xl font-semibold tracking-[-0.05em] tabular-nums">{requests.toLocaleString("en-US")}</p>
          <p className="mt-1 text-[#c4d3ca]">tickets a month, tagged overnight</p>
          <div aria-hidden="true" className="mt-auto flex h-28 items-end gap-1 pt-7">
            {Array.from({ length: 24 }, (_, hour) => (
              <span key={hour} style={{ "--i": hour } as CSSProperties} className={`stand flex-1 rounded-sm ${hour < 7 ? "h-full bg-lime" : "h-2 bg-white/25"}`} />
            ))}
          </div>
          <p aria-hidden="true" className="mt-2 flex justify-between font-mono text-xs text-[#dcebe2]"><span>00:00</span><span>24:00</span></p>
        </div>
      </div>
      <div className="p-5 sm:p-7">
        <h3 className="text-2xl sm:text-3xl">Work that can wait costs less</h3>
        <p className="mt-3 text-muted">Nobody is watching a nightly job. If it can finish within 24 hours, many providers charge less for it.</p>
      </div>
    </article>
  );
}
