"use client";

import { useEffect, useRef } from "react";

/**
 * Holds the animations of the element around it until it is scrolled into view, then plays them once.
 * Without JavaScript nothing is held back, so the content is always there.
 */
export function Seen() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const host = marker.current?.parentElement;
    if (!host) return;
    // The observer measures for us. Measuring each card here would slow the page down as it loads.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (!entry.isIntersecting && entry.boundingClientRect.top > window.innerHeight) {
          host.dataset.wait = "";
          return;
        }
        delete host.dataset.wait;
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(host);
    return () => {
      observer.disconnect();
      delete host.dataset.wait;
    };
  }, []);
  return <span ref={marker} hidden />;
}
