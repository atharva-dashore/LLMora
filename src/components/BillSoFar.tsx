import type { ReactNode } from "react";
import { analyzeLine } from "@/engine/analyze";
import { formatUsd } from "@/lib/format";
import { parseDraft, type DraftLine } from "@/workload/draft";
import { Amount } from "./Amount";

/** Today's cost, updated while the visitor types. It stays in view beside the form on wide screens. */
export function BillSoFar({ draft, asOf, children }: { draft: DraftLine[]; asOf: string; children: ReactNode }) {
  const lines = draft.map((line, index) => {
    const parsed = parseDraft([line]);
    const workload = parsed.ok ? parsed.workload[0] : undefined;
    return {
      id: line.id,
      name: line.label.trim() || `Workload ${index + 1}`,
      cost: workload ? analyzeLine(workload, { asOf, peak: false }).currentCost : null,
    };
  });
  const total = lines.reduce((sum, { cost }) => sum + (cost ?? 0), 0);

  return (
    <section aria-labelledby="bill-so-far" className="on-night relative isolate overflow-hidden rounded-sheet bg-night p-6 text-white shadow-float lg:sticky lg:top-24">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(120%_55%_at_80%_0%,#0f6b46_0%,transparent_70%)]" />
      <h3 id="bill-so-far" className="text-lg">Your bill today</h3>
      <dl className="mt-4 space-y-2">
        {lines.map(({ id, name, cost }) => (
          <div key={id} className="flex justify-between gap-4">
            <dt className="min-w-0 wrap-anywhere">{name}</dt>
            <dd className={cost === null ? "shrink-0 text-[#a9bab1]" : "shrink-0 font-mono text-[0.95rem]"}>{cost === null ? "Not complete" : formatUsd(cost)}</dd>
          </div>
        ))}
      </dl>
      <p className="stub mt-5 mb-6 flex items-baseline justify-between gap-4 pt-5 font-medium">
        A month <Amount value={total} className="text-4xl font-semibold tracking-tight tabular-nums" />
      </p>
      {children}
      <p className="mt-4 text-sm text-[#a9bab1]">Saved in your browser. It reaches our servers only if you save or share the results.</p>
    </section>
  );
}
