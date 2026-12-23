import { neon } from "@neondatabase/serverless";
import { countTry, reserveSpend, visitorKey, type Query } from "./limits";
import { askModel, worstCaseUsd } from "./openrouter";
import type { IntakeServices } from "./service";

const DATABASE_TIMEOUT_MS = 5_000;

/** Null unless everything is set. Without the database there is no spend cap, so the AI stays off. */
function readConfig() {
  const { OPENROUTER_API_KEY, DATABASE_URL, RATE_LIMIT_SECRET, AI_INTAKE, AI_MODELS } = process.env;
  if (AI_INTAKE === "off" || !OPENROUTER_API_KEY || !DATABASE_URL || !RATE_LIMIT_SECRET) return null;
  const models = AI_MODELS?.split(",").map((id) => id.trim()).filter(Boolean);
  return {
    apiKey: OPENROUTER_API_KEY,
    databaseUrl: DATABASE_URL,
    secret: RATE_LIMIT_SECRET,
    models: models?.length ? models : undefined,
  };
}

export const isIntakeOn = () => readConfig() !== null;

export function createServices(ip: string): IntakeServices | null {
  const config = readConfig();
  if (config === null) return null;
  const query: Query = (sql, params) => {
    const fetchOptions = { signal: AbortSignal.timeout(DATABASE_TIMEOUT_MS) };
    return neon(config.databaseUrl, { fetchOptions }).query(sql, params);
  };
  return {
    countTry: () => countTry(query, visitorKey(ip, config.secret)),
    reserveSpend: (description) => reserveSpend(query, worstCaseUsd(description, config.models)),
    askModel: (description) => askModel(description, config.apiKey, config.models),
  };
}
