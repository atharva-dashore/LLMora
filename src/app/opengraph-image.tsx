import { ImageResponse } from "next/og";
import { OgLight } from "@/lib/ogLight";

export const alt = "LLMora: find out what your LLM bill should be";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: 72, background: "#05130e", color: "#ffffff",
        }}
      >
        <OgLight kept={0} />
        <span style={{ fontSize: 40 }}>LLMora</span>
        <span style={{ fontSize: 116, lineHeight: 1.05, letterSpacing: -4, maxWidth: 1000, marginTop: 40 }}>Find out what your LLM bill should be</span>
      </div>
    ),
    size,
  );
}
