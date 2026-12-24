import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Details deleted | LLMora", robots: { index: false } };

export default function ForgottenPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold">Your details are deleted</h1>
      <p className="mt-3">Our email provider removes its copy of the email within 30 days.</p>
      <Link href="/" className="button mt-6 inline-flex items-center">Back to LLMora</Link>
    </main>
  );
}
