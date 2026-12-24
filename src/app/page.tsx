import { connection } from "next/server";
import { Calculator } from "@/components/Calculator";
import { isIntakeOn } from "@/intake/server";
import { readStorage } from "@/server/database";

export default async function HomePage() {
  // Read the settings on each visit, so turning a feature off needs no rebuild.
  await connection();
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="text-lg font-bold">LLMora</p>
      <h1 className="mt-6 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
        Find out what your LLM bill should be
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Describe each way you use an LLM. You&apos;ll see what it costs today, what would cost less, and why. No login or email needed.
      </p>
      <Calculator intakeOn={isIntakeOn()} storageOn={readStorage() !== null} />
    </main>
  );
}
