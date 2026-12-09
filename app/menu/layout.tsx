import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "התפריט",
  description: "התפריט של הסביח של פוקוס: סביחים, תוספות ושתייה, עם המחירים של היום.",
};

/** The frame of the menu page. The page title lives in page.tsx, so a single edit of that file can change it. */
export default function MenuLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-8">
      {children}
    </main>
  );
}
