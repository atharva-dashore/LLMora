"use client";

import { useEffect, useRef, useState } from "react";
import { analyzeWorkload } from "@/engine/analyze";
import type { WorkloadReport } from "@/engine/types";
import { blankLine, EXAMPLE_DRAFT, isBlank, parseDraft, type DraftErrors, type DraftLine } from "@/workload/draft";
import { MAX_LINES } from "@/workload/schema";
import { saveDraft, useDraft } from "@/workload/store";
import { LineEditor } from "./LineEditor";
import { Results } from "./Results";

const today = () => new Date().toISOString().slice(0, 10);

/** A report plus the form contents it was calculated from, so we can tell when it is out of date. */
interface Calculated {
  report: WorkloadReport;
  from: DraftLine[];
}

export function Calculator() {
  const draft = useDraft();
  const blank = isBlank(draft);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [calculated, setCalculated] = useState<Calculated | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (calculated) resultsHeading.current?.focus();
  }, [calculated]);

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);

  const updateLine = (next: DraftLine) => saveDraft(draft.map((line) => (line.id === next.id ? next : line)));

  const replaceDraft = (next: DraftLine[]) => {
    saveDraft(next);
    setErrors({});
    setCalculated(null);
  };

  const calculate = () => {
    const parsed = parseDraft(draft);
    setErrors(parsed.ok ? {} : parsed.errors);
    setCalculated(
      parsed.ok ? { report: analyzeWorkload(parsed.workload, { asOf: today(), peak: false }), from: draft } : null,
    );
  };

  const errorCount = Object.values(errors).reduce((total, line) => total + Object.keys(line).length, 0);

  return (
    <>
      <form
        ref={form}
        noValidate
        className="mt-8"
        onSubmit={(event) => {
          event.preventDefault();
          calculate();
        }}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">
            Your workloads
          </h2>
          {/* One button, so the example can never overwrite something the visitor typed. */}
          <button
            type="button"
            className="button"
            onClick={() => replaceDraft(blank ? EXAMPLE_DRAFT : [blankLine(crypto.randomUUID())])}
          >
            {blank ? "Fill in an example" : "Clear form"}
          </button>
        </div>

        <div className="space-y-5">
          {draft.map((line, index) => (
            <LineEditor
              key={line.id}
              line={line}
              position={index + 1}
              errors={errors[line.id]}
              onChange={updateLine}
              onRemove={draft.length > 1 ? () => saveDraft(draft.filter((l) => l.id !== line.id)) : undefined}
            />
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button type="submit" className="button button-primary">
            Calculate savings
          </button>
          {draft.length < MAX_LINES && (
            <button type="button" className="button" onClick={() => saveDraft([...draft, blankLine(crypto.randomUUID())])}>
              Add another workload
            </button>
          )}
        </div>
        <p role="alert" className="mt-3 font-medium text-error">
          {errorCount > 0 && `${errorCount} ${errorCount === 1 ? "field needs" : "fields need"} attention.`}
        </p>
        <p className="text-sm text-muted">This form is saved in your browser, not on our servers.</p>
      </form>

      {calculated && (
        <Results report={calculated.report} outdated={calculated.from !== draft} headingRef={resultsHeading} />
      )}
    </>
  );
}
