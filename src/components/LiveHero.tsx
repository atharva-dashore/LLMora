"use client";

import { useRouter } from "next/navigation";
import { useState, type CSSProperties, type ReactNode } from "react";
import { MODELS } from "@/catalog/models";
import { analyzeLine } from "@/engine/analyze";
import type { LeverId, QualityNeed, WorkloadLine } from "@/engine/types";
import { formatUsd } from "@/lib/format";
import { keptShare } from "@/lib/light";
import { blankLine } from "@/workload/draft";
import { fillIfBlank } from "@/workload/store";
import { Amount } from "./Amount";
import { Arrow } from "./Arrow";
import { LightBars } from "./LightBars";
import { Segmented } from "./Segmented";

const VOLUMES = [5_000, 10_000, 25_000, 40_000, 100_000, 250_000, 500_000, 1_000_000, 2_500_000, 5_000_000];
const QUALITY: { value: QualityNeed; label: string }[] = [
  { value: "frontier", label: "Frontier" },
  { value: "good-enough", label: "Good enough" },
  { value: "cheapest", label: "Cheapest" },
];
const CHOICES = MODELS.filter((model) => model.role !== "small");

type Setup = Pick<
  WorkloadLine,
  "modelId" | "requestsPerMonth" | "inputTokens" | "outputTokens" | "task" | "quality" | "repeatedPrefixShare" | "batchableShare"
>;

const EXAMPLES: { name: string; setup: Setup }[] = [
  { name: "Support bot", setup: { modelId: "gpt-4o", requestsPerMonth: 500_000, inputTokens: 3_000, outputTokens: 400, task: "chat", quality: "good-enough", repeatedPrefixShare: 0.6, batchableShare: 0 } },
  { name: "Code review", setup: { modelId: "claude-opus-5-6", requestsPerMonth: 100_000, inputTokens: 12_000, outputTokens: 1_500, task: "code", quality: "frontier", repeatedPrefixShare: 0.3, batchableShare: 0 } },
  { name: "Ticket tags", setup: { modelId: "gpt-4o", requestsPerMonth: 2_500_000, inputTokens: 800, outputTokens: 40, task: "classification", quality: "cheapest", repeatedPrefixShare: 0.5, batchableShare: 1 } },
  { name: "Document Q&A", setup: { modelId: "gemini-4-carbon", requestsPerMonth: 250_000, inputTokens: 8_000, outputTokens: 500, task: "rag", quality: "good-enough", repeatedPrefixShare: 0.4, batchableShare: 0 } },
];

/** The opening of the landing page. The calculator is real, and the light behind it falls with the bill. */
export function LiveHero({ asOf, children }: { asOf: string; children: ReactNode }) {
  const router = useRouter();
  const [example, setExample] = useState(0);
  const [setup, setSetup] = useState<Setup>(EXAMPLES[0]!.setup);
  const change = (next: Partial<Setup>) => setSetup({ ...setup, ...next });

  const report = analyzeLine({ id: "live", label: "", ...setup }, { asOf, peak: false });
  const { currentCost, optimisedCost, recommendedModel, currentModel } = report;
  const kept = keptShare(currentCost, optimisedCost);
  const volume = VOLUMES.indexOf(setup.requestsPerMonth);
  const requests = setup.requestsPerMonth.toLocaleString("en-US");
  const share = (value: number) => `${Math.round(value * 100)}%`;

  const names: Record<LeverId, string> = {
    downgrade: `Switch to ${recommendedModel.name}`,
    routing: `Send easy requests to ${recommendedModel.name}`,
    caching: "Cache the repeated prompt",
    batch: "Use batch pricing",
  };
  const steps = report.levers
    .filter((lever) => lever.saving > 0.005)
    .map((lever, index, all) => {
      const left = currentCost - all.slice(0, index + 1).reduce((sum, { saving }) => sum + saving, 0);
      return { ...lever, name: names[lever.lever], from: left / currentCost, to: (left + lever.saving) / currentCost };
    });

  /** Carries this setup into the full form, unless the visitor already has something there. */
  const openForm = () => {
    fillIfBlank([
      {
        ...blankLine(crypto.randomUUID()),
        label: EXAMPLES[example]!.name,
        modelId: setup.modelId,
        task: setup.task,
        quality: setup.quality,
        requestsPerMonth: requests,
        inputTokens: setup.inputTokens.toLocaleString("en-US"),
        outputTokens: setup.outputTokens.toLocaleString("en-US"),
        repeatedPrefixShare: String(Math.round(setup.repeatedPrefixShare * 100)),
        batchableShare: String(Math.round(setup.batchableShare * 100)),
      },
    ]);
    router.push("/check");
  };

  return (
    <section className="on-night relative isolate text-white">
      <div className="absolute inset-x-0 top-0 -z-10 h-[68rem] sm:h-[62rem]">
        <LightBars kept={kept} />
      </div>
      {children}

      <div className="wrap rise mt-12 pb-8" style={{ "--delay": "140ms" } as CSSProperties}>
        <div role="group" aria-label="Example workloads" className="mx-auto relative mb-5 grid w-full max-w-xl grid-cols-2 rounded-[1.1rem] bg-night/65 p-1 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)] backdrop-blur-md sm:grid-cols-4">
          <span
            aria-hidden="true"
            className="absolute top-1 left-1 h-11 w-[calc((100%-0.5rem)/2)] translate-x-(--col2) translate-y-(--row2) rounded-[0.85rem] bg-white transition-[translate] duration-250 ease-out motion-reduce:transition-none sm:w-[calc((100%-0.5rem)/4)] sm:translate-x-(--col4) sm:translate-y-0"
            style={{ "--col2": `${(example % 2) * 100}%`, "--row2": `${Math.floor(example / 2) * 100}%`, "--col4": `${example * 100}%` } as CSSProperties}
          />
          {EXAMPLES.map(({ name, setup: next }, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={index === example}
              className="relative min-h-11 cursor-pointer rounded-[0.85rem] text-[0.95rem] font-medium text-[#e4eee8] transition-[color,transform] duration-200 active:scale-[0.97] aria-pressed:text-ink"
              onClick={() => {
                setExample(index);
                setSetup(next);
              }}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="bezel">
          <section aria-labelledby="live-bill" className="grid overflow-hidden rounded-sheet bg-night lg:grid-cols-[25rem_1fr]">
            <div className="flex flex-col gap-6 p-5 sm:p-8">
              <h2 id="live-bill" className="text-xl tracking-tight">Your setup</h2>
              <div>
                <label htmlFor="live-model" className="mb-1.5 block font-medium">Model today</label>
                <select id="live-model" className="control" value={setup.modelId} onChange={(event) => change({ modelId: event.target.value })}>
                  {CHOICES.map((model) => (
                    <option key={model.id} value={model.id}>{model.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="live-volume" className="flex justify-between gap-2 font-medium">
                  Requests a month <span className="font-mono tabular-nums">{requests}</span>
                </label>
                <input
                  id="live-volume"
                  type="range"
                  className="volume"
                  min={0}
                  max={VOLUMES.length - 1}
                  value={volume}
                  aria-valuetext={requests}
                  style={{ "--fill": `${(volume / (VOLUMES.length - 1)) * 100}%` } as CSSProperties}
                  onChange={(event) => change({ requestsPerMonth: VOLUMES[Number(event.target.value)]! })}
                />
              </div>
              <Segmented night name="live-quality" legend="Quality you need" options={QUALITY} value={setup.quality} onChange={(quality) => change({ quality })} />
              <p className="mt-auto text-sm text-[#a9bab1]">
                {setup.inputTokens.toLocaleString("en-US")} tokens in and {setup.outputTokens.toLocaleString("en-US")} out per request, with {share(setup.repeatedPrefixShare)} of the prompt repeated. List prices.
              </p>
            </div>

            <div className="flex min-h-[30rem] flex-col border-t border-white/10 bg-dusk p-5 sm:p-8 lg:border-t-0 lg:border-l">
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 tabular-nums">
                <div>
                  <p className="font-medium text-[#c4d3ca]">Your bill should be</p>
                  <p className="mt-1 text-6xl leading-none font-semibold tracking-[-0.05em] text-lime sm:text-[5.5rem]">
                    <Amount value={optimisedCost} />
                  </p>
                </div>
                <p className="font-medium text-[#c4d3ca] sm:text-right">
                  Today
                  <span className="block text-2xl text-white">
                    {steps.length > 0 ? <s className="struck"><Amount value={currentCost} /></s> : <Amount value={currentCost} />}
                  </span>
                </p>
              </div>
              <p aria-live="polite" className="sr-only">
                Today {formatUsd(currentCost)} a month. It should be {formatUsd(optimisedCost)} a month.
              </p>

              <ul className="my-8 space-y-4 tabular-nums">
                <LiveStep name={`${currentModel.name} at list price`} amount={formatUsd(currentCost)} from={0} to={1} color="bg-white" />
                {steps.map(({ lever, name, saving, from, to }) => (
                  <LiveStep key={lever} name={name} amount={`−${formatUsd(saving)}`} from={from} to={to} color="bg-linear-to-r from-[#2fae68] to-lime" />
                ))}
                {steps.length === 0 && <li className="text-[#c4d3ca]">Nothing to correct. This setup already fits the quality you need.</li>}
              </ul>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <p className="text-[#c4d3ca]">
                  <Amount value={(currentCost - optimisedCost) * 12} className="font-semibold text-white" /> less a year
                </p>
                <button type="button" className="button button-lime" onClick={openForm}>
                  Edit every detail <Arrow />
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}

function LiveStep({ name, amount, from, to, color }: { name: string; amount: string; from: number; to: number; color: string }) {
  // Tiny savings still get a visible sliver.
  const right = Math.min(100 - to * 100, 99);
  const left = Math.min(from * 100, 100 - right - 1);
  return (
    <li>
      <p className="flex justify-between gap-4">
        <span>{name}</span>
        <span className="font-mono whitespace-nowrap">{amount}</span>
      </p>
      <div aria-hidden="true" className="relative mt-2 h-3 overflow-hidden rounded-full bg-white/8">
        <div className={`cut ${color}`} style={{ clipPath: `inset(0 ${right}% 0 ${left}% round 99px)` }} />
      </div>
    </li>
  );
}
