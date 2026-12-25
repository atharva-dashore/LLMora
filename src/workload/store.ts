import { useSyncExternalStore } from "react";
import { BLANK_DRAFT, isBlank, restoreDraft, type DraftLine } from "./draft";

const STORAGE_KEY = "llmora:workload:v1";

let draft: DraftLine[] | null = null;
const listeners = new Set<() => void>();

function readDraft(): DraftLine[] {
  if (draft === null) {
    try {
      draft = restoreDraft(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      // Storage can be blocked by browser settings. The form still works, it just isn't saved.
      draft = BLANK_DRAFT;
    }
  }
  return draft;
}

export function saveDraft(next: DraftLine[]): void {
  draft = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Same as above: keep working without saving.
  }
  listeners.forEach((notify) => notify());
}

/** Used by the landing page. Never replaces something the visitor typed. */
export function fillIfBlank(next: DraftLine[]): void {
  if (isBlank(readDraft())) saveDraft(next);
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

/** The form's contents, kept in the browser so a reload never loses them. */
export const useDraft = () => useSyncExternalStore(subscribe, readDraft, () => BLANK_DRAFT);
