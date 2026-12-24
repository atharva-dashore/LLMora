import type { Metadata } from "next";
import Link from "next/link";
import { Results } from "@/components/Results";
import type { WorkloadReport } from "@/engine/types";
import { formatUsd } from "@/lib/format";
import { getReport } from "./report";

/** A saved report never changes, so each page is built on its first visit and kept for a day. */
export const revalidate = 86400;
export const generateStaticParams = () => [];

const headline = ({ band, currentMonthly, optimisedMonthly }: WorkloadReport) =>
  band === "low"
    ? `This ${formatUsd(currentMonthly)} a month LLM setup has little left to save`
    : `This LLM bill could drop from ${formatUsd(currentMonthly)} to ${formatUsd(optimisedMonthly)} a month`;

export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { report } = await getReport(id);
  const title = headline(report);
  const description = "See the workloads, the cheaper setup and the reasons. Check your own LLM bill for free.";
  return {
    title: `${title} | LLMora`,
    description,
    // People share these links on purpose. Search engines should not list them.
    robots: { index: false },
    openGraph: { title, description, type: "website", siteName: "LLMora", url: `/r/${id}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ReportPage({ params }: PageProps<"/r/[id]">) {
  const { report, asOf, pricesCheckedOn } = await getReport((await params).id);
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/" className="text-lg font-bold">LLMora</Link>
      <h1 className="mt-6 max-w-3xl text-balance text-3xl font-bold tracking-tight sm:text-4xl">{headline(report)}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Link href="/" className="button button-primary inline-flex items-center">Check your own LLM bill</Link>
        <p className="text-muted">Free. No login or email needed.</p>
      </div>
      <Results report={report} pricesCheckedOn={pricesCheckedOn} heading={`Report from ${asOf}`} />
    </main>
  );
}
