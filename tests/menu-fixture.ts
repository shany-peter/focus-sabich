import type { Dish } from "@/lib/menu";

/**
 * A fixed copy of the menu for the check, so it never touches Supabase or the network.
 * The same six dishes as supabase/seed.sql.
 */
export const MENU_FIXTURE: Dish[] = [
  {
    id: 1,
    name: "סביח קלאסי",
    description: "פיתה עם חציל מטוגן, ביצה חומה, תפוח אדמה, טחינה, סלט קצוץ ועמבה.",
    price: 32,
    category: "סביחים",
    available: true,
    image: "/dishes/sabich-classic.webp",
    sort_order: 1,
  },
  {
    id: 2,
    name: "סביח בצלחת",
    description: "כל מה שיש בסביח הקלאסי, על צלחת, עם פיתה בצד.",
    price: 38,
    category: "סביחים",
    available: true,
    image: "/dishes/sabich-plate.webp",
    sort_order: 2,
  },
  {
    id: 3,
    name: "חצי מנה",
    description: "חצי פיתה עם המילוי של הסביח הקלאסי.",
    price: 22,
    category: "סביחים",
    available: true,
    image: "/dishes/sabich-half.webp",
    sort_order: 3,
  },
  {
    id: 4,
    name: "עמבה בצד",
    description: "כוסית עמבה ליד המנה.",
    price: 4,
    category: "תוספות",
    available: true,
    image: "/dishes/amba-side.webp",
    sort_order: 4,
  },
  {
    id: 5,
    name: "ביצה חומה",
    description: "ביצה חומה שלמה, מבושלת כל הלילה.",
    price: 6,
    category: "תוספות",
    available: true,
    image: "/dishes/brown-egg.webp",
    sort_order: 5,
  },
  {
    id: 6,
    name: "לימונענע",
    description: "לימון סחוט, נענע וקרח גרוס.",
    price: 12,
    category: "שתייה",
    available: true,
    image: "/dishes/limonana.webp",
    sort_order: 6,
  },
];
