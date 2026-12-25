import { useState } from "react";
import { z } from "zod";
import { MAX_DESCRIPTION, MIN_DESCRIPTION } from "@/intake/description";
import type { IntakeFailure } from "@/intake/service";
import { draftSchema, type DraftLine } from "@/workload/draft";
import { Field } from "./Field";

const TIMEOUT_MS = 35_000;
const PLACEHOLDER =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

const MESSAGES: Record<IntakeFailure, string> = {
  off: "Reading descriptions is turned off right now.",
  invalid: `Write between ${MIN_DESCRIPTION} and ${MAX_DESCRIPTION.toLocaleString("en-US")} characters.`,
  "too-many": "You've reached the limit of 5 descriptions an hour.",
  cap: "This feature has reached its limit for today.",
  failed: "Something went wrong while reading your description.",
  "nothing-found": "We couldn't find an LLM workload in that description. Try adding the model, the task and how many requests you send.",
};
const isFailure = (reason: string): reason is IntakeFailure => Object.hasOwn(MESSAGES, reason);

const replySchema = z.union([
  z.object({ ok: z.literal(true), lines: draftSchema }),
  z.object({ ok: z.literal(false), reason: z.string() }),
]);

/** Every failure ends the same way: a clear message, and the form below still works. */
async function requestLines(description: string): Promise<DraftLine[] | string> {
  try {
    const response = await fetch("/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const reply = replySchema.parse(await response.json());
    if (reply.ok) return reply.lines;
    return MESSAGES[isFailure(reply.reason) ? reply.reason : "failed"];
  } catch {
    return MESSAGES.failed;
  }
}

export function IntakeBox({ enabled, onLines }: { enabled: boolean; onLines: (lines: DraftLine[]) => void }) {
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  if (!enabled) {
    return <p className="mt-6 text-lg text-[#dcebe2]">{MESSAGES.off} You can fill in the form yourself.</p>;
  }

  const submit = async () => {
    const length = description.trim().length;
    if (length < MIN_DESCRIPTION || length > MAX_DESCRIPTION) {
      setMessage(MESSAGES.invalid);
      return;
    }
    setBusy(true);
    setMessage("");
    const result = await requestLines(description);
    setBusy(false);
    if (typeof result === "string") setMessage(`${result} You can fill in the form below instead.`);
    else onLines(result);
  };

  return (
    <form
      className="bezel mx-auto mt-10 max-w-4xl text-left text-ink"
      onSubmit={(event) => {
        event.preventDefault();
        if (!busy) void submit();
      }}
    >
      <div className="rounded-sheet bg-surface p-5 sm:p-7">
        <Field
          id="description"
          label="Describe how you use LLMs"
          hint="An AI model fills in the form from this. Leave out names, customer data and secrets. You check everything before we calculate."
        >
          {(control) => (
            <textarea
              {...control}
              rows={4}
              maxLength={MAX_DESCRIPTION}
              placeholder={PLACEHOLDER}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          )}
        </Field>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button type="submit" className="button button-primary" aria-disabled={busy}>
            {busy ? "Reading your description..." : "Fill in the form for me"}
          </button>
          <p role="alert" className="font-medium text-error">
            {message}
          </p>
        </div>
      </div>
    </form>
  );
}
