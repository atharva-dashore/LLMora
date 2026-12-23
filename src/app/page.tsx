import { Calculator } from "@/components/Calculator";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="text-lg font-bold">LLMora</p>
      <h1 className="mt-6 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
        Find out what your LLM bill should be
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Describe each way you use an LLM. You&apos;ll see what it costs today, what would cost less, and why. No login or email needed.
      </p>
      <Calculator />
    </main>
  );
}
