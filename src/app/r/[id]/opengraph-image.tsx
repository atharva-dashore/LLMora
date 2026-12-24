import { ImageResponse } from "next/og";
import { formatUsd } from "@/lib/format";
import { getReport } from "./report";

export const alt = "LLM cost report: current spend, possible spend and yearly saving";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when a report link is posted. X uses it too. */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { report } = await getReport((await params).id);
  const { currentMonthly, optimisedMonthly, annualSaving } = report;
  const low = report.band === "low";
  const bars = [
    { label: "Now", cost: currentMonthly, color: "#8fa39a" },
    { label: "Possible", cost: optimisedMonthly, color: "#6fe0b5" },
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: "56px 72px", background: "#13211c", color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32 }}>
          <span>LLMora</span>
          <span style={{ color: "#b9c9c2" }}>What should your LLM bill be?</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 40, color: "#b9c9c2" }}>
            {low ? "Little left to save on a bill of" : "This team could save"}
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", color: "#6fe0b5", lineHeight: 1 }}>
            <span style={{ fontSize: 168, letterSpacing: -6 }}>{formatUsd(low ? currentMonthly : annualSaving)}</span>
            <span style={{ fontSize: 56, marginLeft: 28, marginBottom: 22 }}>{low ? "a month" : "a year"}</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {bars.map(({ label, cost, color }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", fontSize: 32 }}>
              <span style={{ width: 160 }}>{label}</span>
              <div
                style={{
                  width: Math.max(6, (600 * cost) / Math.max(currentMonthly, optimisedMonthly, 0.01)),
                  height: 44, background: color, borderRadius: 6,
                }}
              />
              <span style={{ marginLeft: 20 }}>{`${formatUsd(cost)} a month`}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    // A saved report never changes, so the CDN keeps each image for a week.
    { ...size, headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" } },
  );
}
