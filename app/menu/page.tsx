import { Fragment } from "react";
import { MenuMessage, MenuRow } from "@/components/MenuBoard";
import { byCategory, getMenu, groupByCategory } from "@/lib/menu";

// The first category gets bigger photos. Each category gets an anchor for the links on top.
const FEATURED_CATEGORY = "סביחים";
const ANCHORS: Record<string, string> = { סביחים: "sabich", תוספות: "sides", שתייה: "drinks" };

export default async function MenuPage() {
  const menu = await getMenu();

  if (menu.error) {
    return (
      <MenuPageFrame>
        <Board>
          <MenuMessage title="שגיאה בטעינת התפריט" text="התפריט לא נטען כרגע. נסו לרענן את העמוד בעוד דקה." />
        </Board>
      </MenuPageFrame>
    );
  }

  const dishes = menu.items.filter((item) => item.available).sort(byCategory);
  const groups = groupByCategory(dishes).map((group, index) => ({
    ...group,
    anchor: ANCHORS[group.category] ?? `category-${index + 1}`,
  }));

  if (groups.length === 0) {
    return (
      <MenuPageFrame>
        <Board>
          <MenuMessage title="אין כרגע מנות בתפריט" text="נסו לרענן את העמוד בעוד כמה דקות." />
        </Board>
      </MenuPageFrame>
    );
  }

  return (
    <MenuPageFrame>
      <nav aria-label="קטגוריות בתפריט" className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
        {groups.map((group) => (
          <a
            key={group.anchor}
            href={`#${group.anchor}`}
            className="font-display text-[1.9rem] leading-tight font-bold text-tile underline-offset-4 hover:underline"
          >
            {group.category}
          </a>
        ))}
      </nav>

      <Board>
        {groups.map((group, index) => (
          <Fragment key={group.anchor}>
            {index > 0 ? <div aria-hidden="true" className="tiles my-6 h-3 rounded-site" /> : null}
            <section id={group.anchor} aria-labelledby={`${group.anchor}-title`} className="scroll-mt-6">
              <h2 id={`${group.anchor}-title`} className="font-display text-[2.4rem] leading-none font-bold text-tile">
                {group.category}
              </h2>
              <ul className="mt-2">
                {group.items.map((dish, row) => (
                  <MenuRow
                    key={dish.id}
                    dish={dish}
                    large={group.category === FEATURED_CATEGORY}
                    eager={index === 0 && row === 0}
                  />
                ))}
              </ul>
            </section>
          </Fragment>
        ))}
      </Board>
    </MenuPageFrame>
  );
}

/** The page title. It sits in this file so one edit here can change it. */
function MenuPageFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="max-w-2xl pt-6 pb-2">
        <h1 className="font-display text-[3.6rem] leading-none font-bold text-balance text-aubergine sm:text-[4.5rem]">המנות של היום</h1>
      </div>
      {children}
    </>
  );
}

function Board({ children }: { children: React.ReactNode }) {
  return (
    <div className="board mt-4">
      <div className="board-face px-4 py-6 sm:px-8">{children}</div>
    </div>
  );
}
