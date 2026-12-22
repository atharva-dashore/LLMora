import { BENCHMARKS } from "./benchmarks";
import type { BenchmarkScores, Task, Tier } from "./types";

/**
 * Tiers are computed from published scores by the rules below, never set by hand.
 * Changing a threshold here changes MODEL_TIERS.md the next time docs are generated.
 */
interface TaskRule {
  metric: string;
  score: (s: BenchmarkScores) => number | null;
  /** Minimum score for tiers 1, 2 and 3. */
  thresholds: readonly [number, number, number];
  /** Tasks where inventing facts is the main risk. */
  penaliseHallucination?: boolean;
}

const mean = (a: number | null, b: number | null) => (a === null || b === null ? null : (a + b) / 2);
const knowledge = (s: BenchmarkScores) => s.knowledgeWork;

export const TASK_RULES: Record<Task, TaskRule> = {
  chat: { metric: "AA-Briefcase", score: knowledge, thresholds: [1450, 1150, 1000] },
  summarisation: { metric: "AA-Briefcase", score: knowledge, thresholds: [1450, 1150, 1000], penaliseHallucination: true },
  rag: { metric: "AA-Briefcase", score: knowledge, thresholds: [1450, 1150, 1000], penaliseHallucination: true },
  classification: { metric: "AA-Briefcase", score: knowledge, thresholds: [1450, 1050, 600] },
  code: {
    metric: "mean of Terminal-Bench 4.1 and FrontierCode 2.0",
    score: (s) => mean(s.terminal, s.frontierCode),
    thresholds: [0.45, 0.28, 0.12],
  },
  agentic: {
    metric: "mean of AutomationBench-AA and Terminal-Bench 4.1",
    score: (s) => mean(s.automation, s.terminal),
    thresholds: [0.58, 0.4, 0.25],
  },
};

/** Tier 1 also needs this overall Intelligence Index, so one good score can't make a model "frontier". */
export const FRONTIER_MIN_INDEX = 45;
/** Below this AA-Omniscience non-hallucination rate, RAG and summarisation drop one tier. */
export const MIN_NON_HALLUCINATION = 0.25;
/** IFBench score that is enough for tier 3 classification on its own. */
export const MIN_IFBENCH_FOR_CLASSIFICATION = 0.6;

const demote = (tier: Tier | null): Tier | null =>
  tier === null || tier === 3 ? null : ((tier + 1) as Tier);

export function deriveTier(task: Task, scores: BenchmarkScores): Tier | null {
  const rule = TASK_RULES[task];
  const value = rule.score(scores);
  let tier: Tier | null = null;

  if (value !== null) {
    const index = rule.thresholds.findIndex((minimum) => value >= minimum);
    tier = index === -1 ? null : ((index + 1) as Tier);
  }
  // Only high/max effort was published, which flatters the model against medium-effort scores.
  if (scores.effort === "high" || scores.effort === "max") tier = demote(tier);
  // A cap, not a second penalty: applied after demotion so a model is only marked down once.
  if (tier === 1 && (scores.intelligenceIndex ?? 0) < FRONTIER_MIN_INDEX) tier = 2;

  if (rule.penaliseHallucination && (scores.nonHallucination ?? 1) < MIN_NON_HALLUCINATION) {
    tier = demote(tier);
  }
  if (
    tier === null &&
    task === "classification" &&
    (scores.instructionFollowing ?? 0) >= MIN_IFBENCH_FOR_CLASSIFICATION
  ) {
    tier = 3;
  }
  return tier;
}

/** Null when the model is untested, too weak for the task, or legacy. */
export function getTier(modelId: string, task: Task): Tier | null {
  const scores = BENCHMARKS[modelId];
  return scores ? deriveTier(task, scores) : null;
}
