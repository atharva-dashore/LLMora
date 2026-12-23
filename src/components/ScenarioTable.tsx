import type { Scenario } from "@/engine/types";
import { formatUsd } from "@/lib/format";

/** The same recommendation under other rates or caching outcomes. */
export function ScenarioTable({ scenarios }: { scenarios: Scenario[] }) {
  if (scenarios.length === 0) return null;
  return (
    <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="What-if costs">
      <table className="w-full min-w-md text-left">
        <thead className="text-sm text-muted">
          <tr>
            <th scope="col" className="py-2 pr-4 font-medium">What if</th>
            <th scope="col" className="py-2 pr-4 text-right font-medium">Today</th>
            <th scope="col" className="py-2 pr-4 text-right font-medium">After</th>
            <th scope="col" className="py-2 text-right font-medium">Monthly saving</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {scenarios.map((s) => (
            <tr key={s.id} className="border-t border-line align-top">
              <th scope="row" className="py-2 pr-4 font-normal">{s.label}</th>
              <td className="py-2 pr-4 text-right">{formatUsd(s.currentCost)}</td>
              <td className="py-2 pr-4 text-right">{formatUsd(s.optimisedCost)}</td>
              <td className="py-2 text-right">{formatUsd(s.saving)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
