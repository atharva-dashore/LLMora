import { readStorage } from "@/server/database";
import { countTry, visitorKey } from "@/server/rateLimit";
import { askModel, worstCaseUsd } from "./openrouter";
import type { IntakeServices } from "./service";
import { reserveSpend } from "./spend";

const TRIES_PER_HOUR = 5;

/** Null unless everything is set. Without the database there is no spend cap, so the AI stays off. */
function readConfig() {
  const { OPENROUTER_API_KEY, AI_INTAKE, AI_MODELS } = process.env;
  const storage = readStorage();
  if (AI_INTAKE === "off" || !OPENROUTER_API_KEY || !storage) return null;
  const models = AI_MODELS?.split(",").map((id) => id.trim()).filter(Boolean);
  return { ...storage, apiKey: OPENROUTER_API_KEY, models: models?.length ? models : undefined };
}

export const isIntakeOn = () => readConfig() !== null;

export function createServices(ip: string): IntakeServices | null {
  const config = readConfig();
  if (config === null) return null;
  const { query, secret, apiKey, models } = config;
  return {
    countTry: () => countTry(query, visitorKey("intake", ip, secret), TRIES_PER_HOUR),
    reserveSpend: (description) => reserveSpend(query, worstCaseUsd(description, models)),
    askModel: (description) => askModel(description, apiKey, models),
  };
}
