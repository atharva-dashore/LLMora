import type { Metadata } from "next";
import { readForgetToken } from "@/leads/store";
import { readStorage } from "@/server/database";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Delete your details | LLMora", robots: { index: false }, referrer: "no-referrer" };

/** Opening this page deletes nothing, because mail scanners open links in emails. */
export default async function ForgetPage({ params, searchParams }: PageProps<"/forget/[token]">) {
  const { token } = await params;
  const storage = readStorage();
  const valid = storage !== null && readForgetToken(token, storage.secret) !== null;
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap min-h-[70vh] pt-40 pb-24 text-lg">
        <h1 className="text-5xl sm:text-6xl">{valid ? "Delete your details" : "This link doesn't work"}</h1>
        {valid ? (
          <form action="/api/forget" method="post">
            <p className="mt-4 max-w-prose">
              This removes the email, company, role and spend you gave with this request. The public report stays, because it holds none of them.
            </p>
            {(await searchParams).failed && (
              <p role="alert" className="mt-3 font-medium text-error">Something went wrong. Please try again.</p>
            )}
            <input type="hidden" name="token" value={token} />
            <button type="submit" className="button button-primary mt-6">Delete my details</button>
          </form>
        ) : (
          <p className="mt-4 max-w-prose">Open it again from the email, and check that the whole link was copied.</p>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
