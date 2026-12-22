import type { LeverId, LineReport, WorkloadLine } from "@/engine/types";

export function makeLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "line-1",
    label: "Support bot",
    modelId: "gpt-4o",
    requestsPerMonth: 40_000,
    inputTokens: 3_000,
    outputTokens: 400,
    task: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0,
    batchableShare: 0,
    ...overrides,
  };
}

export const leverSaving = (report: LineReport, lever: LeverId) =>
  report.levers.find((l) => l.lever === lever)?.saving ?? 0;
