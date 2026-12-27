import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/syne";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import CustomCursor from "@/components/CustomCursor";
import "./globals.css";

export const metadata: Metadata = {
  title: "Abhishek Kushwaha — Specialist Programmer & Full-Stack Engineer",
  description:
    "Portfolio of Abhishek Kushwaha — Specialist Programmer at Infosys, B.Tech CSE (IIIT Una), building AI agents, Python ETL pipelines, and Next.js web products.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased bg-paper text-ink selection:bg-accent selection:text-paper">
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}
