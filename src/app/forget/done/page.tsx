import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Details deleted | LLMora", robots: { index: false } };

export default function ForgottenPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap min-h-[70vh] pt-40 pb-24 text-lg">
        <h1 className="text-5xl sm:text-6xl">Your details are deleted</h1>
        <p className="mt-4 max-w-prose">Our email provider removes its copy of the email within 30 days.</p>
        <Link href="/" className="button mt-6">Back to LLMora</Link>
      </main>
      <SiteFooter />
    </>
  );
}
