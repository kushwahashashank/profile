import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/syne";
import "@fontsource-variable/jetbrains-mono";
import CustomCursor from "@/components/CustomCursor";
import "./globals.css";

export const metadata: Metadata = {
  title: "Abhishek Kushwaha — Creative Engineer & Product Designer",
  description:
    "Interactive Next.js portfolio featuring scroll-driven 3D typography, paper & ink aesthetics, and full-stack product craft.",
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
