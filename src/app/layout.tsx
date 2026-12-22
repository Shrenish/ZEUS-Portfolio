import type { Metadata } from "next";
import { Geist_Mono, Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "ZEUS — Nocturne Atlas | Shrenish Saravanan",
  description:
    "An architecture of ideas. A world of possibilities. Interactive 3D architectural portfolio of Shrenish Saravanan, Software Developer & AI Engineer.",
  openGraph: {
    title: "ZEUS — Nocturne Atlas | Shrenish Saravanan",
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
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${manrope.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen bg-[#080E16] font-sans text-[#EAE6DC] antialiased selection:bg-[#D6A66A]/25 selection:text-[#EAE6DC]">
        {children}
      </body>
    </html>
  );
}
