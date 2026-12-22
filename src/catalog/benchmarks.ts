import type { BenchmarkScores } from "./types";

/** Published scores, copied from Artificial Analysis on 2026-12-22. `null` means not published. */
export const BENCHMARKS: Record<string, BenchmarkScores> = {
  "claude-fable-5-2": { testedAs: "Claude Fable 5.2 (Medium, Default Fallback)", effort: "medium", intelligenceIndex: 53.5, knowledgeWork: 1615, nonHallucination: 0.415, automation: 0.634, terminal: 0.545, frontierCode: 0.413, instructionFollowing: null },
  "claude-opus-5-6": { testedAs: "Claude Opus 5.6 (Medium, Default Fallback)", effort: "medium", intelligenceIndex: 58.9, knowledgeWork: 1646, nonHallucination: 0.648, automation: 0.821, terminal: 0.662, frontierCode: 0.529, instructionFollowing: null },
  "claude-sonnet-5-6": { testedAs: "Claude Sonnet 5.6 (Medium, Default Fallback)", effort: "medium", intelligenceIndex: 49.1, knowledgeWork: 1496, nonHallucination: 0.573, automation: 0.741, terminal: 0.52, frontierCode: 0.482, instructionFollowing: null },
  "claude-haiku-5-5": { testedAs: "Claude Haiku 5.5 (Medium)", effort: "medium", intelligenceIndex: 22.1, knowledgeWork: 1361, nonHallucination: 0.596, automation: 0.282, terminal: 0.152, frontierCode: 0.161, instructionFollowing: null },
  "gpt-6-3-astra": { testedAs: "GPT-6.3 Astra (Medium)", effort: "medium", intelligenceIndex: 53.7, knowledgeWork: 1486, nonHallucination: 0.5, automation: 0.713, terminal: 0.606, frontierCode: 0.448, instructionFollowing: null },
  "gpt-6-2-sol": { testedAs: "GPT-6.2 Sol (Medium)", effort: "medium", intelligenceIndex: 47.9, knowledgeWork: 1491, nonHallucination: 0.389, automation: 0.647, terminal: 0.535, frontierCode: 0.414, instructionFollowing: null },
  "gpt-6-1-terra": { testedAs: "GPT-6.1 Terra (Medium)", effort: "medium", intelligenceIndex: 33.7, knowledgeWork: 1193, nonHallucination: 0.604, automation: 0.568, terminal: 0.318, frontierCode: 0.345, instructionFollowing: null },
  "gpt-6-luna": { testedAs: "GPT-6 Luna (Medium)", effort: "medium", intelligenceIndex: 16.3, knowledgeWork: 1096, nonHallucination: 0.147, automation: 0.354, terminal: 0.025, frontierCode: 0.128, instructionFollowing: null },
  "gemini-4-carbon": { testedAs: "Gemini 4 Carbon (Medium)", effort: "medium", intelligenceIndex: 53.4, knowledgeWork: 1602, nonHallucination: 0.958, automation: 0.767, terminal: 0.616, frontierCode: 0.395, instructionFollowing: null },
  "gemini-4-neon": { testedAs: "Gemini 4 Neon (Medium)", effort: "medium", intelligenceIndex: 50.5, knowledgeWork: 1514, nonHallucination: 0.838, automation: 0.784, terminal: 0.551, frontierCode: 0.369, instructionFollowing: null },
  "gemini-helium": { testedAs: "Gemini Helium (Medium)", effort: "medium", intelligenceIndex: 39.9, knowledgeWork: 1518, nonHallucination: 0.801, automation: 0.698, terminal: 0.394, frontierCode: 0.238, instructionFollowing: null },
  "gemini-4-hydrogen": { testedAs: "Gemini 4 Hydrogen (Medium)", effort: "medium", intelligenceIndex: 36.0, knowledgeWork: 1296, nonHallucination: 0.875, automation: 0.687, terminal: 0.283, frontierCode: 0.315, instructionFollowing: null },
  "gemini-3-5-flash-lite": { testedAs: "Gemini 3.5 Flash-Lite", effort: "default", intelligenceIndex: null, knowledgeWork: 659, nonHallucination: 0.733, automation: 0.341, terminal: 0.01, frontierCode: 0.06, instructionFollowing: null },
  "mistral-large-4": { testedAs: "Mistral Large 4 (Medium)", effort: "medium", intelligenceIndex: null, knowledgeWork: 1185, nonHallucination: 0.752, automation: 0.435, terminal: 0.227, frontierCode: 0.133, instructionFollowing: null },
  "mistral-5-flash": { testedAs: "Mistral 5 Flash (Max)", effort: "max", intelligenceIndex: 36.7, knowledgeWork: 1673, nonHallucination: 0.549, automation: 0.793, terminal: 0.444, frontierCode: 0.249, instructionFollowing: null },
  "mistral-5-nano": { testedAs: "Mistral 5 Nano (Max)", effort: "max", intelligenceIndex: 33.3, knowledgeWork: 1590, nonHallucination: 0.824, automation: 0.752, terminal: 0.328, frontierCode: 0.282, instructionFollowing: null },
  "deepseek-v4-pro": { testedAs: "DeepSeek V4 Pro 0813 (High)", effort: "high", intelligenceIndex: null, knowledgeWork: 1147, nonHallucination: 0.059, automation: 0.39, terminal: 0.061, frontierCode: 0.167, instructionFollowing: null },
  "deepseek-v4-1-flash": { testedAs: "DeepSeek V4.1 Flash 1214 (High)", effort: "high", intelligenceIndex: 35.6, knowledgeWork: 1621, nonHallucination: 0.403, automation: 0.744, terminal: 0.525, frontierCode: 0.269, instructionFollowing: null },
  "kimi-k3-1-pro": { testedAs: "Kimi K3.1 Pro (Max)", effort: "max", intelligenceIndex: 43.1, knowledgeWork: 1662, nonHallucination: 0.627, automation: 0.732, terminal: 0.682, frontierCode: 0.255, instructionFollowing: null },
  "glm-5-3-flash": { testedAs: "GLM-5.3-Flash (Max)", effort: "max", intelligenceIndex: 25.9, knowledgeWork: 1443, nonHallucination: 0.617, automation: 0.54, terminal: 0.328, frontierCode: 0.172, instructionFollowing: null },
  "gpt-oss-120b": { testedAs: "gpt-oss-120b (High)", effort: "high", intelligenceIndex: null, knowledgeWork: 0, nonHallucination: 0.131, automation: 0.0, terminal: 0, frontierCode: 0, instructionFollowing: 0.69 },
  "gpt-oss-20b": { testedAs: "gpt-oss-20b (High)", effort: "high", intelligenceIndex: null, knowledgeWork: 0, nonHallucination: null, automation: null, terminal: 0, frontierCode: null, instructionFollowing: 0.651 },
};
