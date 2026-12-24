import type { Metadata } from "next";
import { readForgetToken } from "@/leads/store";
import { readStorage } from "@/server/database";

export const metadata: Metadata = { title: "Delete your details | LLMora", robots: { index: false }, referrer: "no-referrer" };

/** Opening this page deletes nothing, because mail scanners open links in emails. */
export default async function ForgetPage({ params, searchParams }: PageProps<"/forget/[token]">) {
  const { token } = await params;
  const storage = readStorage();
  const valid = storage !== null && readForgetToken(token, storage.secret) !== null;
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold">{valid ? "Delete your details" : "This link doesn't work"}</h1>
      {valid ? (
        <form action="/api/forget" method="post">
          <p className="mt-3">
            This removes the email, company, role and spend you gave with this request. The public report stays, because it holds none of them.
          </p>
          {(await searchParams).failed && (
            <p role="alert" className="mt-3 font-medium text-error">Something went wrong. Please try again.</p>
          )}
          <input type="hidden" name="token" value={token} />
          <button type="submit" className="button button-primary mt-6">Delete my details</button>
        </form>
      ) : (
        <p className="mt-3">Open it again from the email, and check that the whole link was copied.</p>
      )}
    </main>
  );
}
