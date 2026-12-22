import type { Metadata } from "next";
import { Cormorant_Garamond, IBM_Plex_Mono, Manrope } from "next/font/google";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant-garamond",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
});

export const metadata: Metadata = {
  title: "ZEUS — Shrenish Saravanan | Software Developer & AI Engineer",
  description:
    "Interactive 3D architectural portfolio of Shrenish Saravanan, Software Developer & AI Engineer.",
  openGraph: {
    title: "ZEUS — Shrenish Saravanan | Software Developer & AI Engineer",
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
      className={`${cormorantGaramond.variable} ${manrope.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-[#080B0F] font-sans text-[#E9EDE8] antialiased selection:bg-[#00BFA6]/30 selection:text-[#E9EDE8]">
        {children}
      </body>
    </html>
  );
}
