const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** Cents matter on small bills and are noise on large ones. */
export function formatUsd(value: number): string {
  if (value > 1e-6 && value < 0.005) return "under $0.01";
  if (Math.abs(value) < 0.005) return "$0";
  return Math.abs(value) < 100 ? cents.format(value) : whole.format(value);
}

const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

/** "2026-12-24" becomes "24 December 2026". */
export const formatDate = (isoDate: string) => day.format(new Date(isoDate));
