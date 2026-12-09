import { renderToStaticMarkup } from "react-dom/server";
import { describe, test, vi } from "vitest";
import { MENU_FIXTURE } from "./menu-fixture";

// Keep everything in lib/menu.ts, but replace the Supabase read with the fixed menu.
// The check never touches Supabase or the network.
vi.mock("@/lib/menu", async (importOriginal) => {
  const { MENU_FIXTURE } = await import("./menu-fixture");
  return {
    ...(await importOriginal<typeof import("../lib/menu")>()),
    getMenu: async () => ({ items: MENU_FIXTURE }),
  };
});

import MenuPage from "@/app/menu/page";

describe("app/menu/page.tsx", () => {
  test("the menu page shows the dishes", async () => {
    const html = renderToStaticMarkup(await MenuPage());
    const shown = MENU_FIXTURE.filter((dish) => html.includes(dish.name));

    if (shown.length === 0) {
      throw new Error("menu page shows no dishes");
    }
  });
});
