import { useRef, useState } from "react";
import { z } from "zod";
import type { WorkloadLine, WorkloadReport } from "@/engine/types";
import { MAX_DETAIL, MAX_EMAIL, SPEND_BANDS, type LeadKind } from "@/leads/lead";
import { formatUsd } from "@/lib/format";
import { Field } from "./Field";
import { ShareCard } from "./ShareCard";

const TIMEOUT_MS = 20_000;
const FAILED = "Something went wrong. Please try again.";
const MESSAGES: Record<string, string> = {
  off: "Saving is turned off right now.",
  invalid: "Check your email address and try again.",
  "too-many": "You've reached the hourly limit. Please try again later.",
};

const replySchema = z.object({
  ok: z.boolean(),
  id: z.string().optional(),
  status: z.enum(["sent", "saved"]).optional(),
  reason: z.string().optional(),
});
type Reply = z.infer<typeof replySchema>;

async function post(path: string, body: unknown): Promise<Reply> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return replySchema.parse(await response.json());
  } catch {
    return { ok: false };
  }
}
const explain = (reply: Reply) => MESSAGES[reply.reason ?? ""] ?? FAILED;

interface SavePanelProps {
  workload: WorkloadLine[];
  report: WorkloadReport;
  /** Set when the visitor chose "Talk to Meterline" above. */
  wantsCall: boolean;
  onWantsCall: (wantsCall: boolean) => void;
}

/** Sharing needs no email. Asking for the email creates the same public link first. */
export function SavePanel({ workload, report, wantsCall, onWantsCall }: SavePanelProps) {
  const { band, currentMonthly, optimisedMonthly } = report;
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [shareNote, setShareNote] = useState("");
  const [form, setForm] = useState({ email: "", company: "", role: "", spendBand: "", contactOk: false });
  const [formNote, setFormNote] = useState<{ text: string; failed: boolean }>({ text: "", failed: false });
  const reportId = useRef("");

  const set = (change: Partial<typeof form>) => setForm({ ...form, ...change });

  /** Saves the report once, however many buttons are used. Returns an error message, or null. */
  const ensureSaved = async (): Promise<string | null> => {
    if (reportId.current) return null;
    const reply = await post("/api/reports", { workload });
    if (!reply.ok || !reply.id) return reply.reason === "invalid" ? FAILED : explain(reply);
    reportId.current = reply.id;
    setLink(`${window.location.origin}/r/${reply.id}`);
    return null;
  };

  const share = async () => {
    setBusy(true);
    setShareNote((await ensureSaved()) ?? "");
    setBusy(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setShareNote("Link copied.");
    } catch {
      setShareNote("Your browser blocked copying. Select the link and copy it.");
    }
  };

  const submit = async () => {
    setBusy(true);
    setFormNote({ text: "", failed: false });
    const kind: LeadKind = wantsCall ? "call" : band === "low" ? "price_alert" : "report";
    const problem = await ensureSaved();
    const reply = problem ? null : await post("/api/leads", { ...form, reportId: reportId.current, kind });
    setBusy(false);
    if (!reply?.ok) {
      setFormNote({ text: problem ?? explain(reply ?? { ok: false }), failed: true });
      return;
    }
    const text =
      reply.status === "sent"
        ? "Done. Check your inbox for the report."
        : "Your details are saved, but we didn't send an email this time. Keep your public link.";
    setFormNote({ text, failed: false });
  };

  const postText = band === "low" ? "I checked what my LLM bill should be." : `My LLM bill could drop from ${formatUsd(currentMonthly)} to ${formatUsd(optimisedMonthly)} a month.`;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="sheet p-6 sm:p-9" aria-labelledby="share-heading">
        <h3 id="share-heading" className="text-2xl sm:text-3xl">Share this report</h3>
        <p className="mt-2">
          Anyone with the link can see your models, volumes and savings. Workload names are left out, and you don&apos;t need an email.
        </p>
        {link === "" ? (
          <>
            <button type="button" className="button button-primary mt-4 mb-6" aria-disabled={busy} onClick={() => !busy && void share()}>
              {busy ? "Saving..." : "Create public link"}
            </button>
            <ShareCard report={report} />
          </>
        ) : (
          <div className="mt-4 space-y-3">
            <input
              className="control"
              aria-label="Public link"
              readOnly
              value={link}
              onFocus={(event) => event.target.select()}
            />
            <div className="flex flex-wrap gap-3">
              <button type="button" className="button button-primary" onClick={() => void copy()}>
                Copy link
              </button>
              <a
                className="button"
                target="_blank"
                rel="noreferrer"
                href={`https://x.com/intent/tweet?${new URLSearchParams({ text: postText, url: link })}`}
              >
                Post on X
              </a>
              <a className="button" href={link} target="_blank" rel="noreferrer">
                Open report
              </a>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized, and made on request */}
            <img
              src={`${link}/opengraph-image`}
              alt="The preview people see when you post this link"
              width={1200}
              height={630}
              className="h-auto w-full rounded-[1.25rem]"
            />
          </div>
        )}
        <p role="status" className="mt-3 font-medium">{shareNote}</p>
      </section>

      <section className="sheet p-6 sm:p-9" aria-labelledby="email-heading">
        <h3 id="email-heading" className="text-2xl sm:text-3xl">
          {band === "low" ? "Tell me when prices drop for my stack" : "Email me this report"}
        </h3>
        <form
          className="mt-4 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!busy) void submit();
          }}
        >
          <Field id="lead-email" label="Email">
            {(control) => (
              <input
                {...control}
                type="email"
                required
                autoComplete="email"
                maxLength={MAX_EMAIL}
                value={form.email}
                onChange={(event) => set({ email: event.target.value })}
              />
            )}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="lead-company" label="Company (optional)">
              {(control) => (
                <input
                  {...control}
                  autoComplete="organization"
                  maxLength={MAX_DETAIL}
                  value={form.company}
                  onChange={(event) => set({ company: event.target.value })}
                />
              )}
            </Field>
            <Field id="lead-role" label="Role (optional)">
              {(control) => (
                <input
                  {...control}
                  autoComplete="organization-title"
                  maxLength={MAX_DETAIL}
                  value={form.role}
                  onChange={(event) => set({ role: event.target.value })}
                />
              )}
            </Field>
          </div>
          <Field id="lead-spend" label="Monthly LLM spend (optional)">
            {(control) => (
              <select {...control} value={form.spendBand} onChange={(event) => set({ spendBand: event.target.value })}>
                <option value="">Prefer not to say</option>
                {Object.entries(SPEND_BANDS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            )}
          </Field>
          {band === "high" && (
            <label className="flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                className="size-5 shrink-0"
                checked={wantsCall}
                onChange={(event) => onWantsCall(event.target.checked)}
              />
              I&apos;d like a call with Meterline about saving more
            </label>
          )}
          {band === "normal" && (
            <label className="flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                className="size-5 shrink-0"
                checked={form.contactOk}
                onChange={(event) => set({ contactOk: event.target.checked })}
              />
              Meterline may contact me about discounted capacity
            </label>
          )}
          <button type="submit" className="button button-primary" aria-disabled={busy}>
            {busy ? "Sending..." : band === "low" ? "Tell me about price drops" : wantsCall ? "Request a call" : "Email me the report"}
          </button>
          <p role={formNote.failed ? "alert" : "status"} className={formNote.failed ? "font-medium text-error" : "font-medium"}>
            {formNote.text}
          </p>
        </form>
        <p className="mt-3 text-sm text-muted">
          This also creates a public link, which never shows your email, company or role. We keep these details for up to 12 months, and each email has a link to delete them.
        </p>
      </section>
    </div>
  );
}
