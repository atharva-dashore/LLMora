import type { ReactNode, Ref } from "react";
import { PRICES_CHECKED_ON } from "@/catalog/providers";
import { LOW_IMPACT_SHARE } from "@/engine/assumptions";
import type { WorkloadReport } from "@/engine/types";
import { formatUsd } from "@/lib/format";
import { LeverChart } from "./LeverChart";
import { LineResult } from "./LineResult";
import { ScenarioTable } from "./ScenarioTable";

function Verdict({ report, onTalk }: { report: WorkloadReport; onTalk?: () => void }) {
  const { band, monthlySaving, committedCapacitySaving, committedCapacityIfUnchanged, currentMonthly, optimisedMonthly } = report;
  if (band === "low") {
    const efficient = monthlySaving < report.currentMonthly * LOW_IMPACT_SHARE;
    return (
      <p className="panel p-4 text-lg sm:p-6">
        <strong>{efficient ? "This setup is already efficient." : "There isn't much money to save here."}</strong>{" "}
        {monthlySaving < 0.005
          ? "We found nothing worth changing."
          : `The most we found is ${formatUsd(monthlySaving)} a month, which may not be worth the work.`}
      </p>
    );
  }
  const offers = [
    { plan: "Keep your current models and setup", bill: currentMonthly, saving: committedCapacityIfUnchanged },
    { plan: "Make the changes we recommend", bill: optimisedMonthly, saving: committedCapacitySaving },
  ];
  const prominent = band === "high";
  return (
    <section
      className={`rounded-xl p-4 sm:p-6 ${prominent ? "bg-ink text-white" : "border border-line bg-surface"}`}
      aria-labelledby="meterline-heading"
    >
      <h3 id="meterline-heading" className="text-xl font-bold">
        {prominent ? "Save more with Meterline" : "What Meterline could add"}
      </h3>
      <p className="mt-2 max-w-3xl">
        Meterline sells LLM capacity at a committed-use discount. We assume a flat 20% off list price. These savings are not included in the numbers above.
      </p>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        {offers.map(({ plan, bill, saving }) => (
          <div key={plan}>
            <dt className="font-medium">{plan}</dt>
            <dd>
              <span className="text-2xl font-bold tabular-nums">{formatUsd(saving)}</span> a month off a {formatUsd(bill)} bill
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 max-w-3xl">
        {monthlySaving > committedCapacityIfUnchanged
          ? `Our recommended changes save more on their own: ${formatUsd(monthlySaving)} a month.`
          : `Our recommended changes save ${formatUsd(monthlySaving)} a month on their own.`}
      </p>
      {prominent && onTalk && (
        <button type="button" className="button mt-4 text-ink" onClick={onTalk}>
          Talk to Meterline
        </button>
      )}
    </section>
  );
}

const REPO = "https://github.com/atharva-dashore/LLMora/blob/main";

interface ResultsProps {
  report: WorkloadReport;
  heading: string;
  /** Older saved reports keep the date their prices were checked. */
  pricesCheckedOn?: string;
  outdated?: boolean;
  headingRef?: Ref<HTMLHeadingElement>;
  /** Called by "Talk to Meterline". The button is hidden without it. */
  onTalk?: () => void;
  /** Shown after the results, such as the save form. */
  children?: ReactNode;
}

export function Results({
  report,
  heading,
  pricesCheckedOn = PRICES_CHECKED_ON,
  outdated = false,
  headingRef,
  onTalk,
  children,
}: ResultsProps) {
  const headline = [
    { label: "Spend now", value: report.currentMonthly, unit: "a month" },
    { label: "Possible spend", value: report.optimisedMonthly, unit: "a month" },
    { label: "Saving", value: report.annualSaving, unit: "a year" },
  ];
  return (
    <section className="mt-12 space-y-6" aria-labelledby="results-heading">
      <h2 id="results-heading" ref={headingRef} tabIndex={-1} className="scroll-mt-4 text-2xl font-bold outline-none">
        {heading}
      </h2>
      <p role="status" className={outdated ? "rounded-lg bg-notice-soft p-3 font-medium" : "sr-only"}>
        {outdated && "You changed the form. Select Calculate savings to update these results."}
      </p>

      <dl className="panel grid gap-6 p-4 sm:grid-cols-3 sm:p-6">
        {headline.map(({ label, value, unit }, index) => (
          <div key={label}>
            <dt className="text-muted">{label}</dt>
            <dd className={index === 2 ? "text-accent" : undefined}>
              <span className="text-4xl font-bold tracking-tight tabular-nums">{formatUsd(value)}</span> {unit}
            </dd>
          </div>
        ))}
      </dl>

      <Verdict report={report} onTalk={onTalk} />
      <LeverChart levers={report.levers} />

      <div className="space-y-5">
        <h3 className="text-xl font-bold">Workload by workload</h3>
        {report.lines.map((line, index) => (
          <LineResult key={line.line.id} report={line} position={index + 1} />
        ))}
      </div>

      {report.lines.length > 1 && report.scenarios.length > 0 && (
        <section className="panel p-4 sm:p-6" aria-labelledby="scenarios-heading">
          <h3 id="scenarios-heading" className="text-xl font-bold">What could change the total</h3>
          <ScenarioTable scenarios={report.scenarios} />
        </section>
      )}
      {children}
      <p className="text-sm text-muted">
        These are estimates based on list prices checked on {pricesCheckedOn}. The yearly figure is the monthly saving times 12. See every{" "}
        <a className="underline" href={`${REPO}/PRICING_SOURCES.md`}>price source</a> and{" "}
        <a className="underline" href={`${REPO}/MODEL_TIERS.md`}>how models are grouped by quality</a>.
      </p>
    </section>
  );
}
