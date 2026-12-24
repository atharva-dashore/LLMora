import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/siteUrl";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "LLMora: find out what your LLM bill should be",
  description: "See what you spend on LLM APIs, which cheaper setup would do the same job, and why.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
