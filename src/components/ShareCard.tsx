import type { WorkloadReport } from "@/engine/types";
import { formatUsd } from "@/lib/format";
import { keptShare } from "@/lib/light";
import { LightBars } from "./LightBars";
import { Seen } from "./Seen";

/** What a shared report looks like. The real preview image has the same content. */
export function ShareCard({ report }: { report: WorkloadReport }) {
  const { band, currentMonthly, optimisedMonthly, annualSaving } = report;
  const low = band === "low";
  return (
    <div className="@container">
      <Seen />
      <div className="relative isolate flex aspect-[4/3] flex-col overflow-hidden rounded-[1.25rem] p-6 text-white tabular-nums @lg:aspect-[1200/630] sm:p-8">
        <div className="absolute inset-0 -z-10">
          <LightBars kept={keptShare(currentMonthly, optimisedMonthly)} count={16} panel />
        </div>
        <p className="font-medium">{low ? "Little left to save on a bill of" : "This team could save"}</p>
        <p className="mt-1 text-5xl font-semibold tracking-[-0.05em] sm:text-7xl">{formatUsd(low ? currentMonthly : annualSaving)}</p>
        <p className="text-lg font-medium">{low ? "a month" : "a year"}</p>
        <p className="mt-auto flex flex-wrap justify-between gap-x-6 self-stretch rounded-xl bg-night px-4 py-2.5 text-[0.95rem] font-medium">
          <span>Now {formatUsd(currentMonthly)} a month</span>
          <span className="text-lime">Possible {formatUsd(optimisedMonthly)}</span>
        </p>
      </div>
    </div>
  );
}
