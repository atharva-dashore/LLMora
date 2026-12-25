import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { LightBars } from "@/components/LightBars";
import { Results } from "@/components/Results";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import type { WorkloadReport } from "@/engine/types";
import { formatDate, formatUsd } from "@/lib/format";
import { keptShare } from "@/lib/light";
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
    <>
      <SiteHeader />
      <main id="main">
        <section className="on-night relative isolate text-white">
          <div className="absolute inset-0 -z-10"><LightBars kept={keptShare(report.currentMonthly, report.optimisedMonthly)} /></div>
          <div className="wrap rise pt-32 pb-60 text-center sm:pt-40">
            <h1 className="mx-auto max-w-4xl text-[2.75rem] sm:text-7xl">{headline(report)}</h1>
            <div className="mt-9 flex flex-col items-center gap-4">
              <Link href="/check" className="button min-h-13 px-6 text-lg">Check your own LLM bill <Arrow /></Link>
              <p className="text-[#dcebe2]">Free. No login, no email.</p>
            </div>
          </div>
        </section>
        <div className="pt-8">
          <Results report={report} pricesCheckedOn={pricesCheckedOn} heading={`Report from ${formatDate(asOf)}`} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
