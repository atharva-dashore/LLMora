import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default function ReportNotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap min-h-[70vh] pt-40 pb-24 text-lg">
        <h1 className="text-5xl sm:text-6xl">We couldn&apos;t find this report</h1>
        <p className="mt-4 max-w-prose">Check that you copied the whole link.</p>
        <Link href="/check" className="button button-primary mt-6">Check your own LLM bill</Link>
      </main>
      <SiteFooter />
    </>
  );
}
