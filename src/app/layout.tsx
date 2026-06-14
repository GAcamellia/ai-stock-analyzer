import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Stock Analyzer",
  description: "Research stocks, compare ideas, and build beginner-friendly portfolios across US, A-share, and Hong Kong markets.",
  applicationName: "AI Stock Analyzer",
  keywords: ["stock analysis", "portfolio builder", "ETF research", "A-share", "Hong Kong stocks", "US stocks"],
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
