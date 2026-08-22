import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Better La Union — Explore Every Municipality",
  description: "A civic, tourism, and community portal for the Province of La Union.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://launion.gov.ph" />
        <link rel="dns-prefetch" href="https://launion.gov.ph" />
      </head>
      <body>{children}</body>
    </html>
  );
}
