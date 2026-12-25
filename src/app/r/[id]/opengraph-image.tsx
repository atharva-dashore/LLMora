import { ImageResponse } from "next/og";
import { formatUsd } from "@/lib/format";
import { keptShare } from "@/lib/light";
import { OgLight } from "@/lib/ogLight";
import { getReport } from "./report";

export const alt = "LLM cost report: current spend, possible spend and yearly saving";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when a report link is posted. X uses it too. */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { report } = await getReport((await params).id);
  const { currentMonthly, optimisedMonthly, annualSaving } = report;
  const low = report.band === "low";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: "56px 64px", background: "#05130e", color: "#ffffff",
        }}
      >
        <OgLight kept={keptShare(currentMonthly, optimisedMonthly)} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
          <span>LLMora</span>
          <span>What should your LLM bill be?</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: -40 }}>
          <span style={{ fontSize: 42 }}>{low ? "Little left to save on a bill of" : "This team could save"}</span>
          <div style={{ display: "flex", alignItems: "flex-end", lineHeight: 1 }}>
            <span style={{ fontSize: 190, letterSpacing: -9 }}>{formatUsd(low ? currentMonthly : annualSaving)}</span>
            <span style={{ fontSize: 56, marginLeft: 28, marginBottom: 24 }}>{low ? "a month" : "a year"}</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 38, padding: "22px 34px", background: "#05130e", borderRadius: 26 }}>
          <span>{`Now ${formatUsd(currentMonthly)} a month`}</span>
          <span style={{ color: "#c9f26b" }}>{`Possible ${formatUsd(optimisedMonthly)} a month`}</span>
        </div>
      </div>
    ),
    // A saved report never changes, so the CDN keeps each image for a week.
    { ...size, headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" } },
  );
}
