import type { CSSProperties } from "react";
import { lightLevels } from "@/lib/light";

/** Decoration that carries the result: the columns fall further when more of the bill can go. */
export function LightBars({ kept, count = 22, panel = false }: { kept: number; count?: number; panel?: boolean }) {
  return (
    <div aria-hidden="true" className={panel ? "light light-panel" : "light"}>
      {lightLevels(kept, count).map((level, index) => (
        <i key={index} style={{ "--l": level, "--i": index } as CSSProperties} />
      ))}
    </div>
  );
}
