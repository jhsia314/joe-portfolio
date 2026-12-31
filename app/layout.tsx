import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import Providers from "./providers";

const satoshi = localFont({
  src: [
    { path: "../public/fonts/satoshi-300.woff2", weight: "300", style: "normal" },
    { path: "../public/fonts/satoshi-400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/satoshi-500.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/satoshi-700.woff2", weight: "700", style: "normal" },
    { path: "../public/fonts/satoshi-900.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = "https://www.joehsia.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Joe Hsia · Design Leadership (AI, Consumer & Enterprise)",
  description:
    "22 years building products and design organizations across Google, Meta, Verily, Safe Security, Yahoo, and HackerOne. Currently Sr. Director, Product Design (AI) at HackerOne.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Joe Hsia",
    title: "Joe Hsia · Design Leadership where scale, craft, and AI meet",
    description:
      "22 years across Yahoo, Google, Meta, Verily, Safe Security, and HackerOne. Selected AI, enterprise, and consumer product leadership work.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Joe Hsia · Design Leadership",
    description:
      "22 years building products and design organizations at Google, Meta, Verily, Safe Security, Yahoo, and HackerOne.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-slide-tone="light"
      suppressHydrationWarning
      className={`${satoshi.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
