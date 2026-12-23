import type { ReactNode } from "react";

/** What a control needs so its label, hint and error are announced with it. */
export interface ControlProps {
  id: string;
  className: string;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  /** Short marker beside the label, for values the visitor should check. */
  marker?: string;
  children: (control: ControlProps) => ReactNode;
}

export function Field({ id, label, hint, error, marker, children }: FieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
        {marker && (
          <span className="ml-2 inline-block rounded bg-notice-soft px-2 text-sm">{marker}</span>
        )}
      </label>
      {children({
        id,
        className: "control",
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy || undefined,
      })}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}
