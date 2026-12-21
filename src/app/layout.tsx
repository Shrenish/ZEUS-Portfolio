import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "Shrenish Saravanan | Software Developer & AI Engineer",
  description:
    "Explore the portfolio of Shrenish Saravanan, a software developer and AI engineer building AI-enabled applications, backend systems, and practical software experiences.",
  openGraph: {
    title: "Shrenish Saravanan | Software Developer & AI Engineer",
    description:
      "Persistent interactive architectural miniature world portfolio featuring seven unique districts.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-[#080e18] text-[#e9f0f5] antialiased selection:bg-[#51ddf2]/25 selection:text-[#e9f0f5]">
        {children}
      </body>
    </html>
  );
}
