const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** Cents matter on small bills and are noise on large ones. */
export function formatUsd(value: number): string {
  if (Math.abs(value) < 0.005) return "$0";
  return Math.abs(value) < 100 ? cents.format(value) : whole.format(value);
}
