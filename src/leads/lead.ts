import { z } from "zod";

/** Shared by the form and the server. No server code here, so the browser can load it. */
export const LEAD_KINDS = ["report", "price_alert", "call"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];

export const SPEND_BANDS = {
  "under-1k": "Under $1,000",
  "1k-10k": "$1,000 to $10,000",
  "10k-50k": "$10,000 to $50,000",
  "over-50k": "Over $50,000",
} as const;
export type SpendBand = keyof typeof SPEND_BANDS;

export const MAX_EMAIL = 254;
export const MAX_DETAIL = 100;

const optionalText = z
  .string()
  .trim()
  .max(MAX_DETAIL)
  .transform((text) => text || null);

export const leadSchema = z.object({
  reportId: z.string(),
  kind: z.enum(LEAD_KINDS),
  email: z.string().trim().toLowerCase().max(MAX_EMAIL).pipe(z.email()),
  company: optionalText,
  role: optionalText,
  spendBand: z
    .union([z.literal(""), z.enum(Object.keys(SPEND_BANDS) as SpendBand[])])
    .transform((band) => band || null),
  contactOk: z.boolean(),
});
export type Lead = z.infer<typeof leadSchema>;

export type LeadFailure = "off" | "invalid" | "too-many" | "failed";
/** "saved" means the details are stored but no email went out. */
export type LeadResult = { ok: true; status: "sent" | "saved" } | { ok: false; reason: LeadFailure };
