import type { LeverId, LeverSaving } from "@/engine/types";
import { formatUsd } from "@/lib/format";

/** In the order the engine applies them, with the reason for that order. */
const LEVERS: { id: LeverId; name: string; why: string }[] = [
  { id: "downgrade", name: "Cheaper model", why: "First, because the model sets every price that follows." },
  { id: "routing", name: "Routing easy requests", why: "The alternative to switching fully. A workload uses one or the other, never both." },
  { id: "caching", name: "Prompt caching", why: "Priced on the recommended model, not the one being replaced." },
  { id: "batch", name: "Batch pricing", why: "Last, because it discounts whatever cost is left." },
];

export function LeverChart({ levers }: { levers: LeverSaving[] }) {
  const savingOf = (id: LeverId) => levers.find((l) => l.lever === id)?.saving ?? 0;
  const largest = Math.max(...LEVERS.map((l) => savingOf(l.id)), 0.01);
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="levers-heading">
      <h3 id="levers-heading" className="text-xl font-bold">
        Where the savings come from
      </h3>
      <p className="mt-1 text-muted">
        Monthly saving from each step, in the order we apply them. Each step only counts what the one before it left, so nothing is counted twice.
      </p>
      <ol className="mt-5 space-y-5">
        {LEVERS.map(({ id, name, why }) => (
          <li key={id}>
            <div className="flex justify-between gap-4 font-medium">
              <span>{name}</span>
              <span className="tabular-nums">{formatUsd(savingOf(id))}</span>
            </div>
            <div aria-hidden="true" className="mt-1 h-4 border-l border-control">
              <div className="h-full rounded-r bg-accent" style={{ width: `${(Math.max(savingOf(id), 0) / largest) * 100}%` }} />
            </div>
            <p className="mt-1 text-sm text-muted">{why}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
