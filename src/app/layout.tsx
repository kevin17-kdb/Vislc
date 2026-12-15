import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "VisLc (AlgoVerse) — Interactive Visual CS & DSA Laboratory",
  description:
    "Frosted-glass interactive computer science & DSA visualization platform where algorithms, data structures, SQL, and distributed systems come alive.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark-glass"
      className="h-full antialiased"
    >
      <body className="min-h-full studio-backdrop">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
