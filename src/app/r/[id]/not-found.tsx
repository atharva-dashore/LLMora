import Link from "next/link";

export default function ReportNotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold">We couldn&apos;t find this report</h1>
      <p className="mt-3">Check that you copied the whole link.</p>
      <Link href="/" className="button button-primary mt-6 inline-flex items-center">Check your own LLM bill</Link>
    </main>
  );
}
