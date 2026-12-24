import { cache } from "react";
import { notFound } from "next/navigation";
import { loadReport } from "@/reports/store";
import { readStorage } from "@/server/database";

/** Shared by the page, its metadata and its preview image. Reads the database once per request. */
export const getReport = cache(async (id: string) => {
  const storage = readStorage();
  const saved = storage && (await loadReport(storage.query, id));
  return saved ?? notFound();
});
