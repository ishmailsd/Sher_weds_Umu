import type { Metadata } from "next";
import { Cormorant_Garamond, Great_Vibes, Lato } from "next/font/google";
import { BackgroundSlider } from "@/components/BackgroundSlider";
import { CherryBlossoms } from "@/components/CherryBlossoms";
import { SITE_CONFIG } from "@/lib/constants";
import "./globals.css";

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-great-vibes",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
});

const lato = Lato({
  weight: ["300", "400", "700"],
  subsets: ["latin"],
  variable: "--font-lato",
  display: "swap",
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
