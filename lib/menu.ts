import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";

/** One row of the `menu_items` table in Supabase. */
export type Dish = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category: string;
  available: boolean;
  /** A path under public/, like "/dishes/sabich-classic.webp". Empty for a dish with no photo yet. */
  image: string | null;
  sort_order: number;
};

export type Menu = {
  items: Dish[];
  /** Set when the menu could not be read. The full reason is in the server log. */
  error?: string;
};

/**
 * Reads the whole menu from the `menu_items` table in Supabase.
 *
 * The menu lives only in Supabase. The owner changes prices and dishes there,
 * and the site shows the change on the next page load, with no deploy.
 */
export async function getMenu(): Promise<Menu> {
  // Wait for a real visitor request: the menu is never read at build time and never cached.
  await connection();

  try {
    return { items: await readMenuItems() };
  } catch (error) {
    console.error(error);
    return { items: [], error: error instanceof Error ? error.message : String(error) };
  }
}

// The order of the categories on the site. A category added later in Supabase comes after these.
export const CATEGORY_ORDER = ["סביחים", "תוספות", "שתייה"];

function categoryRank(category: string) {
  const index = CATEGORY_ORDER.indexOf(category);
  return index === -1 ? CATEGORY_ORDER.length : index;
}

/** Sorts dishes by category (סביחים, תוספות, שתייה), then by sort_order. */
export function byCategory(a: Dish, b: Dish) {
  return (
    categoryRank(a.category) - categoryRank(b.category) ||
    a.category.localeCompare(b.category, "he") ||
    a.sort_order - b.sort_order
  );
}

/** Splits dishes that are already sorted with byCategory into one group per category. */
export function groupByCategory(dishes: Dish[]) {
  const groups: { category: string; items: Dish[] }[] = [];
  for (const dish of dishes) {
    const last = groups.at(-1);
    if (last && last.category === dish.category) {
      last.items.push(dish);
    } else {
      groups.push({ category: dish.category, items: [dish] });
    }
  }
  return groups;
}

async function readMenuItems(): Promise<Dish[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Supabase is not connected: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is empty. " +
        "Copy .env.example to .env.local, fill in both values from your Supabase project, and restart `npm run dev`.",
    );
  }

  // The client is created here, inside the function, so `next build` works with no env vars at all.
  const supabase = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { data, error } = await supabase
    .from("menu_items")
    .select("id, name, description, price, category, available, image, sort_order")
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Could not read menu_items from Supabase: ${error.message}`);
  }

  return (data ?? []) as Dish[];
}
