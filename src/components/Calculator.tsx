"use client";

import { useEffect, useRef, useState } from "react";
import { analyzeWorkload } from "@/engine/analyze";
import type { WorkloadLine, WorkloadReport } from "@/engine/types";
import { blankLine, EXAMPLE_DRAFT, isBlank, parseDraft, type DraftErrors, type DraftLine } from "@/workload/draft";
import { MAX_LINES } from "@/workload/schema";
import { saveDraft, useDraft } from "@/workload/store";
import { IntakeBox } from "./IntakeBox";
import { LineEditor } from "./LineEditor";
import { Results } from "./Results";
import { SavePanel } from "./SavePanel";

const today = () => new Date().toISOString().slice(0, 10);

/** A report plus the form contents it was calculated from, so we can tell when it is out of date. */
interface Calculated {
  report: WorkloadReport;
  workload: WorkloadLine[];
  from: DraftLine[];
}

export function Calculator({ intakeOn, storageOn }: { intakeOn: boolean; storageOn: boolean }) {
  const draft = useDraft();
  const blank = isBlank(draft);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [calculated, setCalculated] = useState<Calculated | null>(null);
  /** Changes with every calculation, so an old public link is never shown beside new results. */
  const [reportNumber, setReportNumber] = useState(0);
  const [wantsCall, setWantsCall] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const formHeading = useRef<HTMLHeadingElement>(null);
  const [reviewNote, setReviewNote] = useState("");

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
    setReviewNote("");
  };

  /** Adds the AI's reading to the form. Nothing is calculated until the visitor has checked it. */
  const reviewLines = (lines: DraftLine[]) => {
    const added = lines.map((line) => ({ ...line, id: crypto.randomUUID() }));
    const kept = blank ? [] : draft;
    const next = [...kept, ...added].slice(0, MAX_LINES);
    const skipped = kept.length + added.length - next.length;
    replaceDraft(next);
    const count = next.length - kept.length;
    setReviewNote(
      `We added ${count} ${count === 1 ? "workload" : "workloads"}. Check every value, fill in anything marked Missing, and correct anything marked Guessed. Then select Calculate savings.` +
        (skipped > 0 ? ` ${skipped} did not fit, because the form holds ${MAX_LINES}.` : ""),
    );
    formHeading.current?.focus();
  };

  const talkToMeterline = () => {
    setWantsCall(true);
    document.getElementById("lead-email")?.focus();
  };

  const calculate = () => {
    setWantsCall(false);
    const parsed = parseDraft(draft);
    setErrors(parsed.ok ? {} : parsed.errors);
    setReportNumber((number) => number + 1);
    setCalculated(
      parsed.ok
        ? { report: analyzeWorkload(parsed.workload, { asOf: today(), peak: false }), workload: parsed.workload, from: draft }
        : null,
    );
  };

  const errorCount = Object.values(errors).reduce((total, line) => total + Object.keys(line).length, 0);

  return (
    <>
      <IntakeBox enabled={intakeOn} onLines={reviewLines} />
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
          <h2 ref={formHeading} tabIndex={-1} className="text-2xl font-bold outline-none">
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

        <p role="status" className={reviewNote ? "mb-4 rounded-lg bg-notice-soft p-3 font-medium" : "sr-only"}>
          {reviewNote}
        </p>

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
        <p className="text-sm text-muted">This form is saved in your browser. It reaches our servers only if you save or share the results.</p>
      </form>

      {calculated && (
        <Results
          report={calculated.report}
          heading="Your results"
          outdated={calculated.from !== draft}
          headingRef={resultsHeading}
          onTalk={storageOn ? talkToMeterline : undefined}
        >
          {storageOn ? (
            <SavePanel
              key={reportNumber}
              workload={calculated.workload}
              report={calculated.report}
              wantsCall={wantsCall}
              onWantsCall={setWantsCall}
            />
          ) : (
            <p className="text-muted">Saving and sharing are turned off right now.</p>
          )}
        </Results>
      )}
    </>
  );
}
