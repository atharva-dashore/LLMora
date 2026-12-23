import { TIER_NAMES } from "@/engine/explain";
import type { LineReport } from "@/engine/types";
import { formatUsd } from "@/lib/format";
import { ScenarioTable } from "./ScenarioTable";

function recommendation({ action, currentModel, recommendedModel, levers }: LineReport): string {
  if (action === "switch") return `Switch to ${recommendedModel.name}`;
  if (action === "route") return `Send easy requests to ${recommendedModel.name}`;
  const tuned = levers.some((l) => l.saving > 0.005);
  return tuned ? `Keep ${currentModel.name}, use its discounts` : `Keep ${currentModel.name}`;
}

function LowImpact() {
  return <span className="rounded bg-notice-soft px-2 py-0.5 text-sm font-medium whitespace-nowrap">Low impact</span>;
}

export function LineResult({ report, position }: { report: LineReport; position: number }) {
  const { line, currentModel, options, assumptions, scenarios, routingIdea } = report;
  return (
    <article className="panel min-w-0 p-4 sm:p-6">
      <h4 className="text-lg font-bold">{line.label || `Workload ${position}`}</h4>
      <dl className="mt-3 grid gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-sm text-muted">Today</dt>
          <dd className="font-medium">{currentModel.name}</dd>
          <dd className="tabular-nums">{formatUsd(report.currentCost)} a month</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Recommended</dt>
          <dd className="font-medium">
            {recommendation(report)} {report.impact === "low" && <LowImpact />}
          </dd>
          <dd className="tabular-nums">{formatUsd(report.optimisedCost)} a month</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Saving</dt>
          <dd className="font-bold text-accent tabular-nums">{formatUsd(report.saving)} a month</dd>
        </div>
      </dl>
      <p className="mt-4">{report.reason}</p>
      {report.notes.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
          {report.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      {routingIdea && (
        <p className="mt-2 text-muted">
          Idea to test: sending {Math.round(routingIdea.easyShare * 100)}% of requests to {routingIdea.model.name} could save another{" "}
          {formatUsd(routingIdea.extraSaving)} a month. We left it out of your savings because you need frontier quality.
        </p>
      )}

      <h5 className="mt-6 font-bold">Models to compare</h5>
      {options.length === 0 ? (
        <p className="mt-1 text-muted">No other model in our catalog meets your quality need for less.</p>
      ) : (
        <>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {options.map((option) => (
              <li key={option.model.id} className="grid gap-1 py-3 sm:grid-cols-[1fr_8rem_8rem_2fr] sm:gap-4">
                <span className="font-medium">
                  {option.model.name} {option.impact === "low" && <LowImpact />}
                </span>
                <span className="tabular-nums">{formatUsd(option.monthlyCost)} a month</span>
                <span className="inline-block first-letter:uppercase">{TIER_NAMES[option.tier]} tier</span>
                <span className="text-muted">{option.tradeOff}</span>
              </li>
            ))}
          </ul>
          {options.length < 3 && (
            <p className="mt-2 text-sm text-muted">
              Only {options.length} {options.length === 1 ? "model meets" : "models meet"} your quality need for less than you pay today.
            </p>
          )}
        </>
      )}

      {assumptions.length + scenarios.length > 0 && (
        <details className="mt-4">
          <summary className="min-h-11 cursor-pointer py-2 font-medium">Assumptions and what-ifs</summary>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">
            {assumptions.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <ScenarioTable scenarios={scenarios} />
        </details>
      )}
    </article>
  );
}
