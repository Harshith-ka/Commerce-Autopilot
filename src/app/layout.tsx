import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CommercePilot AI — Your AI Employee That Runs Your Store",
  description: "An autonomous AI Commerce Operating System that manages, optimizes, and grows e-commerce businesses with minimal human intervention.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full antialiased">{children}</body>
    </html>
  );
}
