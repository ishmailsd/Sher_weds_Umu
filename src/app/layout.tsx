import type { Metadata } from "next";
import localFont from "next/font/local";
import { BackgroundSlider } from "@/components/BackgroundSlider";
import { CherryBlossoms } from "@/components/CherryBlossoms";
import { SITE_CONFIG } from "@/lib/constants";
import "./globals.css";

const greatVibes = localFont({
  src: "./fonts/great-vibes-latin.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-great-vibes",
  adjustFontFallback: false,
});

const cormorant = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-600.woff2", weight: "600", style: "normal" },
  ],
  display: "swap",
  variable: "--font-cormorant",
  adjustFontFallback: "Times New Roman",
});

const lato = localFont({
  src: [
    { path: "./fonts/lato-latin-300.woff2", weight: "300", style: "normal" },
    { path: "./fonts/lato-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/lato-latin-700.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-lato",
});

export const metadata: Metadata = {
  title: `${SITE_CONFIG.couple.combinedName} — Wedding`,
  description: `You are invited to the wedding of ${SITE_CONFIG.couple.combinedName}.`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${greatVibes.variable} ${cormorant.variable} ${lato.variable}`}>
      <body>
        <BackgroundSlider />
        <CherryBlossoms />
        {children}
      </body>
    </html>
  );
}
