import { writeFileSync } from "node:fs";
import { modelTiersDoc, pricingSourcesDoc } from "./docs";

writeFileSync("PRICING_SOURCES.md", pricingSourcesDoc());
writeFileSync("MODEL_TIERS.md", modelTiersDoc());
