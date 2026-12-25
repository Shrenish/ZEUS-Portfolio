import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#080B0F] font-sans text-[#E9EDE8] antialiased selection:bg-[#00BFA6]/30 selection:text-[#E9EDE8]">
        {children}
      </body>
    </html>
  );
}
