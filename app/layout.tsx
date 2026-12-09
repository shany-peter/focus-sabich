import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Hebrew, Karantina } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import "./globals.css";

// The letters of the sign, the board and the headings.
const karantina = Karantina({
  weight: ["400", "700"],
  subsets: ["hebrew", "latin"],
  variable: "--font-karantina",
  display: "swap",
});

// Everything you read.
const plex = IBM_Plex_Sans_Hebrew({
  weight: ["400", "600", "700"],
  subsets: ["hebrew", "latin"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "הסביח של פוקוס",
    template: "%s | הסביח של פוקוס",
  },
  description: "דוכן סביח ברמת גן. סביח בפיתה ובצלחת, תוספות ושתייה, עם המחירים של היום.",
};

export const viewport: Viewport = {
  themeColor: "#47195c",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="he" dir="rtl" className={`${karantina.variable} ${plex.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:inset-s-4 focus:top-4 focus:z-50 focus:rounded-site focus:bg-aubergine focus:px-4 focus:py-2 focus:text-paper"
        >
          דילוג לתוכן
        </a>
        <SiteHeader />
        <div id="content" className="flex-1">
          {children}
        </div>
        <SiteFooter />
      </body>
    </html>
  );
}
