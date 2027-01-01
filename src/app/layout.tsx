import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { LanguageProvider } from "@/components/LanguageProvider";
import { TransitionProvider } from "@/components/motion/TransitionProvider";
import { getPublicSiteUrl } from "@/config/site";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getPublicSiteUrl()),
  title: "SiteXray — Evidence-Backed Website Teardown & Live Hero Redesign",
  description:
    "Paste any business website URL to inspect monospace DOM & server telemetry, score conversion leaks, preview a live redesigned Hero, and copy ready-to-send WhatsApp or Email outreach pitches.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090E11",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased bg-daylight text-ink-light selection:bg-mint-dark/30 selection:text-ink-light">
        <LanguageProvider>
          <TransitionProvider>{children}</TransitionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
