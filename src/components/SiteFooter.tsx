import Link from "next/link";
import { LINKS } from "@/lib/links";
import { Wordmark } from "./SiteHeader";

export function SiteFooter() {
  return (
    <footer className="on-night bg-night text-white">
      <div className="wrap flex flex-col justify-between gap-8 py-12 md:flex-row md:items-start">
        <div className="max-w-md">
          <Wordmark />
          <p className="mt-4 text-[#b3c3ba]">
            A free tool for Meterline, which sells LLM capacity at a discount. Meterline is a fictional company, and this is a take-home assignment.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-10">
          <li><Link className="inline-flex min-h-11 items-center hover:underline" href="/check">Check my bill</Link></li>
          <li><a className="inline-flex min-h-11 items-center hover:underline" href={LINKS.priceSources}>Price sources</a></li>
          <li><a className="inline-flex min-h-11 items-center hover:underline" href={LINKS.tierRules}>Quality rules</a></li>
          <li><a className="inline-flex min-h-11 items-center hover:underline" href={LINKS.repo}>Source code</a></li>
        </ul>
      </div>
    </footer>
  );
}
