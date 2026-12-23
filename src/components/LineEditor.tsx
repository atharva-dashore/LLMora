import { MODELS } from "@/catalog/models";
import { PROVIDERS } from "@/catalog/providers";
import { TASKS, type Model, type Task } from "@/catalog/types";
import { EASY_SHARE } from "@/engine/assumptions";
import { QUALITY_NEEDS, type QualityNeed } from "@/engine/types";
import type { DraftErrors, DraftField, DraftLine } from "@/workload/draft";
import { Field } from "./Field";

const TASK_OPTIONS: Record<Task, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

const QUALITY_OPTIONS: Record<QualityNeed, string> = {
  frontier: "Must stay frontier",
  "good-enough": "Good enough is fine",
  cheapest: "Cheapest that works",
};

const ROLE_NAMES: Record<Model["role"], string> = {
  flagship: "flagship",
  mid: "mid-tier",
  small: "small",
  legacy: "older model",
};

type TextField = Exclude<DraftField, "task" | "quality" | "modelId">;

interface LineEditorProps {
  line: DraftLine;
  position: number;
  errors?: DraftErrors[string];
  onChange: (line: DraftLine) => void;
  onRemove?: () => void;
}

export function LineEditor({ line, position, errors = {}, onChange, onRemove }: LineEditorProps) {
  const id = (field: keyof DraftLine) => `${line.id}-${field}`;
  const set = (change: Partial<DraftLine>) =>
    // Once the visitor edits a value it is theirs, so it is no longer marked as a guess.
    onChange({ ...line, ...change, inferred: line.inferred.filter((field) => !(field in change)) });
  const marker = (field: DraftField) => {
    if (!line.inferred.some((name) => name === field)) return undefined;
    return line[field] === "" ? "Missing" : "Guessed";
  };

  const text = (field: TextField, label: string, hint?: string, placeholder?: string) => (
    <Field id={id(field)} label={label} hint={hint} error={errors[field]} marker={marker(field)}>
      {(control) => (
        <input
          {...control}
          type="text"
          inputMode={field === "label" ? undefined : "text"}
          autoComplete="off"
          placeholder={placeholder}
          value={line[field]}
          onChange={(event) => set({ [field]: event.target.value })}
        />
      )}
    </Field>
  );

  const checkbox = (field: "alreadyCaching" | "alreadyBatching", label: string) => (
    <label className="flex min-h-11 items-center gap-3">
      <input
        type="checkbox"
        className="size-5 accent-accent"
        checked={line[field]}
        onChange={(event) => set({ [field]: event.target.checked })}
      />
      {label}
    </label>
  );

  const advancedError = Boolean(errors.cacheHitRate || errors.easyShare);

  return (
    <fieldset className="panel min-w-0 p-4 sm:p-6">
      <legend className="sr-only">Workload {position}</legend>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h3 className="text-lg font-bold">Workload {position}</h3>
        {onRemove && (
          <button type="button" className="button" onClick={onRemove}>
            Remove<span className="sr-only"> workload {position}</span>
          </button>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {text("label", "Name (optional)", undefined, "Support bot")}
        <Field id={id("modelId")} label="Current provider and model" error={errors.modelId} marker={marker("modelId")}>
          {(control) => (
            <select {...control} value={line.modelId} onChange={(event) => set({ modelId: event.target.value })}>
              <option value="">Choose a model</option>
              {Object.values(PROVIDERS).map((provider) => (
                <optgroup key={provider.id} label={provider.name}>
                  {MODELS.filter((m) => m.provider === provider.id).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({ROLE_NAMES[m.role]})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          )}
        </Field>
        <Field id={id("task")} label="Task type" marker={marker("task")}>
          {(control) => (
            <select {...control} value={line.task} onChange={(event) => set({ task: event.target.value as Task })}>
              {TASKS.map((task) => (
                <option key={task} value={task}>
                  {TASK_OPTIONS[task]}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field id={id("quality")} label="Quality requirement" marker={marker("quality")}>
          {(control) => (
            <select
              {...control}
              value={line.quality}
              onChange={(event) => set({ quality: event.target.value as QualityNeed })}
            >
              {QUALITY_NEEDS.map((quality) => (
                <option key={quality} value={quality}>
                  {QUALITY_OPTIONS[quality]}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        {text("requestsPerMonth", "Requests per month", "You can type 40k or 1.5m.", "40,000")}
        {text("inputTokens", "Input tokens per request", "The full prompt. 750 English words is about 1,000 tokens.", "3,000")}
        {text("outputTokens", "Output tokens per request", "The average reply, including any reasoning.", "400")}
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {text("repeatedPrefixShare", "Input that repeats every time (%)", "System prompt and shared context at the start of the prompt.")}
        {text("batchableShare", "Requests that can wait up to 24 hours (%)", "Nightly jobs, tagging and reports.")}
      </div>

      <details className="mt-5" open={advancedError || undefined}>
        <summary className="min-h-11 cursor-pointer py-2 font-medium">Discounts you already use, and our estimates</summary>
        <div className="mt-2 grid gap-x-5 gap-y-3 sm:grid-cols-2">
          {checkbox("alreadyCaching", "I already get cached-prompt pricing")}
          {checkbox("alreadyBatching", "I already use batch pricing")}
          {text("cacheHitRate", "Cache hit rate (%)", "Leave empty and we estimate it from your traffic.")}
          {text("easyShare", "Requests a small model could handle (%)", `Leave empty to use our estimate for this task: ${EASY_SHARE[line.task] * 100}%.`)}
        </div>
      </details>
    </fieldset>
  );
}
