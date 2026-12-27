"use client";

import { useLayoutEffect, useRef } from "react";
import { formatUsd } from "@/lib/format";

const DURATION_MS = 550;
const ENTRANCE_MS = 1100;

/** Money that counts to its new value. With countFrom it also counts once when it first appears. The final text is always what React rendered. */
export function Amount({ value, countFrom, className }: { value: number; countFrom?: number; className?: string }) {
  const element = useRef<HTMLSpanElement>(null);
  const shown = useRef(countFrom ?? value);
  const duration = useRef(countFrom === undefined ? DURATION_MS : ENTRANCE_MS);

  useLayoutEffect(() => {
    const node = element.current;
    const from = shown.current;
    if (!node || from === value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = value;
      return;
    }
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min(Math.max((now - start) / duration.current, 0), 1);
      shown.current = progress === 1 ? value : from + (value - from) * (1 - (1 - progress) ** 4);
      node.textContent = formatUsd(shown.current);
      if (progress < 1) frame = requestAnimationFrame(step);
      else duration.current = DURATION_MS;
    };
    step(start);
    return () => {
      cancelAnimationFrame(frame);
      node.textContent = formatUsd(value);
    };
  }, [value]);

  return <span ref={element} className={className}>{formatUsd(value)}</span>;
}
