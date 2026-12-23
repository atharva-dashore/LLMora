import { readFileSync, writeFileSync } from "node:fs";
import { extractionJsonSchema } from "../src/intake/extraction";
import { INTAKE_PROMPT } from "../src/intake/prompt";
import { modelTiersDoc, pricingSourcesDoc } from "./docs";

writeFileSync("PRICING_SOURCES.md", pricingSourcesDoc());
writeFileSync("MODEL_TIERS.md", modelTiersDoc());

/** Replaces the code block between two markers and leaves the hand-written text alone. */
function fill(doc: string, name: string, language: string, content: string): string {
  const [start, end] = [`<!-- ${name}:start -->`, `<!-- ${name}:end -->`];
  const from = doc.indexOf(start);
  const to = doc.indexOf(end);
  if (from === -1 || to === -1) throw new Error(`PROMPTS.md is missing the ${name} markers`);
  return `${doc.slice(0, from + start.length)}\n\`\`\`${language}\n${content}\n\`\`\`\n${doc.slice(to)}`;
}

const prompts = fill(readFileSync("PROMPTS.md", "utf8").replaceAll("\r\n", "\n"), "prompt", "text", INTAKE_PROMPT);
writeFileSync("PROMPTS.md", fill(prompts, "schema", "json", JSON.stringify(extractionJsonSchema, null, 2)));
