import { deleteLead, readForgetToken } from "@/leads/store";
import { readStorage } from "@/server/database";
import { logFailure } from "@/server/request";

const goTo = (path: string) => new Response(null, { status: 303, headers: { Location: path } });

/** Called by the button on /forget/[token]. A plain form, so it works without JavaScript. */
export async function POST(request: Request) {
  const token = (await request.formData().catch(() => null))?.get("token");
  const storage = readStorage();
  const id = storage && readForgetToken(token, storage.secret);
  if (!storage || !id) return goTo("/forget/invalid");
  try {
    await deleteLead(storage.query, id);
    return goTo("/forget/done");
  } catch (error) {
    logFailure("Deleting a lead", error);
    return goTo(`/forget/${String(token)}?failed=1`);
  }
}
