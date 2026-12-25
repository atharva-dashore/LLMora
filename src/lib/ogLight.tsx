import { lightLevels } from "./light";

/** The same falling light as the site, in the few styles the image renderer supports. */
export function OgLight({ kept }: { kept: number }) {
  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex", alignItems: "flex-end" }}>
      {lightLevels(kept, 20).map((level, index) => (
        <div
          key={index}
          style={{
            width: 60, height: Math.round(630 * level),
            backgroundImage: "linear-gradient(to top, #f3f5ec 0%, #e6f7b4 7%, #b5ea62 15%, #3fb56b 26%, #0c7a4f 38%, #0a4c35 56%, #082a1e 84%, #071f16 100%)",
          }}
        />
      ))}
    </div>
  );
}
