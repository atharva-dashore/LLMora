import type { ReactNode, Ref } from "react";
import { PRICES_CHECKED_ON } from "@/catalog/providers";
import { LOW_IMPACT_SHARE } from "@/engine/assumptions";
import type { WorkloadReport } from "@/engine/types";
import { formatDate, formatUsd } from "@/lib/format";
import { LINKS } from "@/lib/links";
import { keptShare } from "@/lib/light";
import { LightBars } from "./LightBars";
import { LineResult } from "./LineResult";
import { SavingsSteps } from "./SavingsSteps";
import { ScenarioTable } from "./ScenarioTable";
import { Amount } from "./Amount";
import { Seen } from "./Seen";

function Verdict({ report, onTalk }: { report: WorkloadReport; onTalk?: () => void }) {
  const { band, monthlySaving, committedCapacitySaving, committedCapacityIfUnchanged, currentMonthly, optimisedMonthly } = report;
  if (band === "low") {
    const efficient = monthlySaving < report.currentMonthly * LOW_IMPACT_SHARE;
    return (
      <p className="sheet p-6 text-xl sm:p-9">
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
      className={prominent ? "appear rounded-sheet bg-lime p-6 sm:p-9" : "sheet appear p-6 sm:p-9"}
      aria-labelledby="meterline-heading"
    >
      <Seen />
      <h3 id="meterline-heading" className="text-2xl sm:text-3xl">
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
              <span className={`text-3xl font-semibold tracking-tight tabular-nums`}>{formatUsd(saving)}</span> a month off a {formatUsd(bill)} bill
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
        <button type="button" className="button button-primary mt-6" onClick={onTalk}>
          Talk to Meterline
        </button>
      )}
    </section>
  );
}

/** The part people screenshot. The light appears only when there is something worth saving. */
function Headline({ report, fresh }: { report: WorkloadReport; fresh: boolean }) {
  const { band, currentMonthly, optimisedMonthly, annualSaving } = report;
  const worthIt = band !== "low";
  return (
    <div className={`relative isolate overflow-hidden rounded-[2.25rem] tabular-nums ${worthIt ? "text-white shadow-card" : "sheet"}`}>
      {worthIt && (
        <div className="absolute inset-0 -z-10"><LightBars kept={keptShare(currentMonthly, optimisedMonthly)} count={20} panel /></div>
      )}
      <dl className={`flex flex-wrap justify-between gap-3 p-6 sm:p-10 ${worthIt ? "sm:min-h-96" : ""}`}>
        <div className={`w-full ${worthIt ? "pb-24 sm:pb-0" : ""}`}>
          <dt className="text-lg font-medium">Possible spend</dt>
          <dd className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-7xl leading-none font-semibold tracking-[-0.055em] sm:text-9xl">
              <Amount value={optimisedMonthly} countFrom={fresh ? currentMonthly : undefined} />
            </span>
            <span className="text-xl font-medium">a month</span>
          </dd>
        </div>
        {[
          { name: "Spend now", amount: worthIt ? <s className="struck">{formatUsd(currentMonthly)}</s> : formatUsd(currentMonthly), unit: "a month" },
          { name: "Saving", amount: formatUsd(annualSaving), unit: "a year" },
        ].map(({ name, amount, unit }) => (
          <div key={name} className={worthIt ? "w-full self-end rounded-2xl bg-night px-5 py-4 sm:w-[calc(50%-0.375rem)]" : "mt-3 w-full sm:w-[calc(50%-0.375rem)]"}>
            <dt className={worthIt ? "text-[#c4d3ca]" : "text-muted"}>{name}</dt>
            <dd className="text-3xl font-semibold tracking-tight">{amount} <span className="text-lg font-medium tracking-normal">{unit}</span></dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

interface ResultsProps {
  report: WorkloadReport;
  heading: string;
  /** Older saved reports keep the date their prices were checked. */
  pricesCheckedOn?: string;
  outdated?: boolean;
  headingRef?: Ref<HTMLHeadingElement>;
  /** Just calculated, so the amount counts down from today's bill. */
  fresh?: boolean;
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
  fresh = false,
  headingRef,
  onTalk,
  children,
}: ResultsProps) {
  return (
    <section className="wrap space-y-6 pb-20" aria-labelledby="results-heading">
      <h2 id="results-heading" ref={headingRef} tabIndex={-1} className="text-4xl outline-none sm:text-5xl">
        {heading}
      </h2>
      <p role="status" className={outdated ? "rounded-2xl bg-mint p-5 font-medium" : "sr-only"}>
        {outdated && "You changed the form. Select Calculate savings to update these results."}
      </p>

      <Headline report={report} fresh={fresh} />
      <Verdict report={report} onTalk={onTalk} />
      <section className="sheet appear p-6 sm:p-9" aria-labelledby="levers-heading">
        <Seen />
        <div>
          <h3 id="levers-heading" className="text-2xl sm:text-3xl">Where the savings come from</h3>
          <p className="mt-2 mb-7 max-w-prose text-muted">
            A month, step by step. Each step only counts what the last one left, so nothing is counted twice.
          </p>
        </div>
        <SavingsSteps report={report} />
      </section>

      <div className="space-y-5">
        <h3 className="pt-8 text-3xl">Workload by workload</h3>
        {report.lines.map((line, index) => (
          <LineResult key={line.line.id} report={line} position={index + 1} />
        ))}
      </div>

      {report.lines.length > 1 && report.scenarios.length > 0 && (
        <section className="sheet appear p-6 sm:p-9" aria-labelledby="scenarios-heading">
          <Seen />
          <h3 id="scenarios-heading" className="text-2xl sm:text-3xl">What could change the total</h3>
          <ScenarioTable scenarios={report.scenarios} />
        </section>
      )}
      {children}
      <p className="text-sm text-muted">
        These are estimates based on list prices checked on {formatDate(pricesCheckedOn)}. The yearly figure is the monthly saving times 12. See every{" "}
        <a className="link" href={LINKS.priceSources}>price source</a> and{" "}
        <a className="link" href={LINKS.tierRules}>how models are grouped by quality</a>.
      </p>
    </section>
  );
}
