"use client";

import { useLayoutEffect, useRef } from "react";
import { formatUsd } from "@/lib/format";

const DURATION_MS = 550;

/** Money that counts to its new value. The final text is always what React rendered. */
export function Amount({ value, className }: { value: number; className?: string }) {
  const element = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);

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
      const progress = Math.min(Math.max((now - start) / DURATION_MS, 0), 1);
      shown.current = progress === 1 ? value : from + (value - from) * (1 - (1 - progress) ** 4);
      node.textContent = formatUsd(shown.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    step(start);
    return () => {
      cancelAnimationFrame(frame);
      node.textContent = formatUsd(value);
    };
  }, [value]);

  return <span ref={element} className={className}>{formatUsd(value)}</span>;
}
