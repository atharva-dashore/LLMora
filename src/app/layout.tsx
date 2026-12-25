import type { Metadata, Viewport } from "next";
import { Figtree, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/siteUrl";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", preload: false });

const title = "LLMora: find out what your LLM bill should be";
const description = "See what you spend on LLM APIs, which cheaper setup would do the same job, and why. Free, with no login.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "LLMora" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#05130e" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="button button-primary fixed top-2 left-2 z-40 not-focus:sr-only">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
