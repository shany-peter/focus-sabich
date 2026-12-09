import Link from "next/link";
import { Fragment } from "react";
import { Time } from "@/components/Time";
import { OPENING_HOURS, STAND_AREA } from "@/lib/stand";

const linkClass = "text-aubergine underline-offset-4 hover:underline";

/** The top of every page: the stand's sign, then a few plain links. */
export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 pt-5 pb-4 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:pt-8">
      <Link href="/" className="sign" aria-label="הסביח של פוקוס, לעמוד הראשי">
        <span className="sign-cap tiles" aria-hidden="true" />
        <span className="sign-face">הסביח של פוקוס</span>
        <span className="sign-cap tiles" aria-hidden="true" />
      </Link>

      <nav aria-label="ניווט ראשי" className="flex flex-wrap gap-x-6 gap-y-1 text-lg font-semibold">
        <Link href="/menu" className={linkClass}>
          התפריט
        </Link>
        <Link href="/#hours" className={linkClass}>
          שעות פתיחה
        </Link>
        <Link href="/#order" className={linkClass}>
          הזמנות
        </Link>
      </nav>
    </header>
  );
}

/** The bottom of every page is the bottom of the stand: where and when, the links, a wooden edge and the tiled base. */
export function SiteFooter() {
  return (
    <footer className="mt-20">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-10 gap-y-4 px-4 pb-6 sm:px-8">
        <div>
          <p className="font-display text-3xl font-bold text-aubergine">הסביח של פוקוס</p>
          <p className="mt-1">{STAND_AREA}</p>
          <p>
            {OPENING_HOURS.map((row, index) => (
              <Fragment key={row.days}>
                {index > 0 ? ", " : null}
                <span className="whitespace-nowrap">
                  {row.days} {row.hours ? <Time>{row.hours}</Time> : "סגור"}
                </span>
              </Fragment>
            ))}
          </p>
        </div>
        <nav aria-label="קישורים" className="flex flex-wrap gap-x-6 gap-y-1 font-semibold">
          <Link href="/menu" className={linkClass}>
            התפריט
          </Link>
          <Link href="/#hours" className={linkClass}>
            שעות פתיחה
          </Link>
          <Link href="/#order" className={linkClass}>
            הזמנות
          </Link>
          <Link href="/#faq" className={linkClass}>
            שאלות נפוצות
          </Link>
          <Link href="/accessibility" className={linkClass}>
            הצהרת נגישות
          </Link>
        </nav>
      </div>
      <div aria-hidden="true" className="h-3 bg-wood" />
      <div aria-hidden="true" className="tiles h-12" />
    </footer>
  );
}
