import type { Metadata } from "next";
import { connection } from "next/server";
import { Calculator } from "@/components/Calculator";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { isIntakeOn } from "@/intake/server";
import { readStorage } from "@/server/database";

export const metadata: Metadata = { title: "Check your LLM bill | LLMora" };

export default async function CheckPage() {
  // Read the settings on each visit, so turning a feature off needs no rebuild.
  await connection();
  return (
    <>
      <SiteHeader action={false} />
      <main id="main">
        <Calculator intakeOn={isIntakeOn()} storageOn={readStorage() !== null} />
      </main>
      <SiteFooter />
    </>
  );
}
