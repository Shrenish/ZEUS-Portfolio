import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "ZEUS — Shrenish Saravanan | Software Developer & AI Engineer",
  description:
    "Interactive miniature world portfolio of Shrenish Saravanan featuring 7 explorable districts: About, Projects, Skills, Experience, Achievements, Research, and Contact.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen bg-[#070d16] text-[#eef6ff] antialiased selection:bg-[#38e2ff]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
