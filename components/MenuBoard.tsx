import { DishImage } from "@/components/DishImage";
import { groupByCategory, type Dish } from "@/lib/menu";

/** A price the way the stand writes it: ₪32. Always left to right, so it never flips. */
export function Price({ value, className = "" }: { value: number; className?: string }) {
  const price = Number(value);
  const amount = Number.isInteger(price) ? String(price) : price.toFixed(2);
  return (
    <span dir="ltr" className={`font-display font-bold whitespace-nowrap tabular-nums ${className}`}>
      {`₪${amount}`}
    </span>
  );
}

/** The price board on the home page: every dish and its price, grouped like the trays on the counter. */
export function BoardRows({ dishes }: { dishes: Dish[] }) {
  return (
    <div className="space-y-6">
      {groupByCategory(dishes).map((group) => (
        <section key={group.category} aria-label={group.category}>
          <h3 className="font-display text-[1.7rem] leading-none font-bold text-tile">{group.category}</h3>
          <ul className="mt-2">
            {group.items.map((dish) => (
              <li key={dish.id} className="flex items-baseline gap-3 py-1">
                <span className="font-display text-[1.9rem] leading-tight font-bold text-aubergine">{dish.name}</span>
                <span aria-hidden="true" className="leader" />
                <Price value={dish.price} className="text-[1.9rem] leading-tight text-ink" />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** One dish on the menu page: the photo on the board, the name, the price and what is in it. */
export function MenuRow({ dish, large = false, eager = false }: { dish: Dish; large?: boolean; eager?: boolean }) {
  return (
    <li className="flex items-center gap-4 py-3 sm:gap-6">
      <div className={`relative shrink-0 ${large ? "size-24 sm:size-32" : "size-16 sm:size-20"}`}>
        <DishImage
          src={dish.image}
          alt={dish.description ? `${dish.name}, ${dish.description}` : dish.name}
          sizes={large ? "128px" : "80px"}
          eager={eager}
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-3">
          <h3 className="font-display text-[1.9rem] leading-tight font-bold text-aubergine">{dish.name}</h3>
          <span aria-hidden="true" className="leader" />
          <Price value={dish.price} className="text-[1.9rem] leading-tight text-ink" />
        </div>
        {dish.description ? <p className="text-ink-soft">{dish.description}</p> : null}
      </div>
    </li>
  );
}

/** A plain message where the dishes would be: when the menu did not load, or when nothing is available. */
export function MenuMessage({ title, text }: { title: string; text: string }) {
  return (
    <div role="status" className="py-4">
      <p className="font-display text-[2.2rem] leading-tight font-bold text-aubergine">{title}</p>
      <p className="mt-1 text-ink-soft">{text}</p>
    </div>
  );
}

/** The board while the dishes are on their way: quiet blocks, no animation. */
export function BoardSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div aria-hidden="true" className="space-y-3 py-1">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="h-6 w-32 rounded-site bg-tahini" />
          <div className="leader" />
          <div className="h-6 w-12 rounded-site bg-tahini" />
        </div>
      ))}
    </div>
  );
}
