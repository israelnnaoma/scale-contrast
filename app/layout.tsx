import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Scale and Contrast",
  description:
    "Paste a web address to see which WCAG criteria it fails. Then fix color contrast, set a type scale and check both on a 1440px page.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

/* Fonts load from Google Fonts in the browser. next/font/google would fetch them at build time,
   which is not possible in every build environment.
   Site fonts: EB Garamond for headings, 42dot Sans for body text, JetBrains Mono for labels and values.
   Instrument Sans, Newsreader and DM Mono are only the typeface choices inside the type scale tool. */
const FONT_URL =
  "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=42dot+Sans:wght@300..800&family=JetBrains+Mono:wght@400;500&family=DM+Mono:wght@400;500&family=Instrument+Sans:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400;6..72,600&display=swap";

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
        <link rel="stylesheet" href={FONT_URL} />
      </head>
      <body>{children}</body>
    </html>
  );
}
