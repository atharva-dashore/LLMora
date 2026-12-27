import type { CSSProperties } from "react";
import type { LeverId, WorkloadReport } from "@/engine/types";
import { formatUsd } from "@/lib/format";

/** In the order the engine applies them, with the reason for that order. */
const STEPS: { id: LeverId; name: string; why: string }[] = [
  { id: "downgrade", name: "Cheaper model", why: "First, because the model sets every price after it." },
  { id: "routing", name: "Routing easy requests", why: "Used instead of a full switch, never as well as one." },
  { id: "caching", name: "Prompt caching", why: "Priced on the new model, not the old one." },
  { id: "batch", name: "Batch pricing", why: "Last, because it discounts what is left." },
];

/** The bill shrinking step by step. Dark is what is still paid, green is what the step removes. */
export function SavingsSteps({ report }: { report: Pick<WorkloadReport, "levers" | "currentMonthly" | "optimisedMonthly"> }) {
  const { levers, currentMonthly, optimisedMonthly } = report;
  const savingOf = (id: LeverId) => levers.find((lever) => lever.lever === id)?.saving ?? 0;
  const width = (cost: number) => `${(Math.max(cost, 0) / Math.max(currentMonthly, 0.01)) * 100}%`;

  const rows = STEPS.map(({ id, name, why }, index) => {
    const saving = savingOf(id);
    const before = STEPS.slice(0, index).reduce((cost, step) => cost - savingOf(step.id), currentMonthly);
    return { name, why, saving, left: before - saving };
  });

  return (
    <div className="@container">
      <ol>
        <li className="grid grid-cols-[1fr_auto] items-center gap-x-8 gap-y-3 pb-5 @3xl:grid-cols-[15rem_1fr_7rem]">
          <span className="font-semibold">Today</span>
          <span className="justify-self-end font-semibold tabular-nums @3xl:order-last">{formatUsd(currentMonthly)}</span>
          <span className="col-span-2 @3xl:col-span-1"><Bar kept="100%" order={0} /></span>
        </li>
        {rows.map(({ name, why, saving, left }, index) => {
          const saves = saving > 0.005;
          return (
            <li key={name} className="grid grid-cols-[1fr_auto] items-center gap-x-8 gap-y-3 border-t border-line py-5 @3xl:grid-cols-[15rem_1fr_7rem]">
              <span>
                <span className="font-semibold">{name}</span>
                <span className="mt-0.5 block text-sm text-muted">{why}</span>
              </span>
              <span className={`justify-self-end text-right tabular-nums @3xl:order-last ${saves ? "font-semibold text-leaf" : "text-muted"}`}>
                {saves ? `−${formatUsd(saving)}` : "No change"}
              </span>
              <span className="col-span-2 @3xl:col-span-1">
                <Bar kept={width(left)} removed={saves ? width(saving) : undefined} order={index + 1} />
              </span>
            </li>
          );
        })}
        <li className="flex items-baseline justify-between border-t border-line pt-5 text-xl font-semibold">
          After every step <span className="text-3xl tracking-tight text-leaf tabular-nums">{formatUsd(optimisedMonthly)}</span>
        </li>
      </ol>
    </div>
  );
}

function Bar({ kept, removed, order }: { kept: string; removed?: string; order: number }) {
  return (
    <span aria-hidden="true" className="block overflow-hidden rounded-lg bg-[#edf0e6]">
      <span className="draw flex h-7 gap-0.5" style={{ "--i": order } as CSSProperties}>
        <span className="min-w-1.5 rounded-r-sm bg-ink" style={{ width: kept }} />
        {removed && <span className="min-w-1.5 rounded-r-lg rounded-l-sm bg-linear-to-r from-[#1d9a5f] to-[#a5e05c]" style={{ width: removed }} />}
      </span>
    </span>
  );
}
