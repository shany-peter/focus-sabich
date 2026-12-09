import Image from "next/image";
import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import { HeroScene, type HeroManifest } from "@/components/HeroScene";
import { BoardRows, BoardSkeleton, MenuMessage } from "@/components/MenuBoard";
import { Time } from "@/components/Time";
import { byCategory, getMenu } from "@/lib/menu";
import { MAPS_URL, OPENING_HOURS } from "@/lib/stand";
import heroManifest from "@/public/hero/manifest.json";
import standPhoto from "@/public/hero-stand.webp";

// The order in which the ingredients go into the pita. The anatomy shows each name, with no extra text.
const BUILD_ORDER = ["פיתה", "חציל", "ביצה חומה", "תפוח אדמה", "עגבנייה", "מלפפון", "פטרוזיליה", "טחינה", "עמבה"];
const INGREDIENT_NOTES: Record<string, string> = {};

// Close-ups from the photo of the counter (public/hero-stand.webp). Each one is a square crop, zoomed
// in 2.5x: `x` and `y` are percentages that move the crop across the photo (0 = start, 100 = end).
const STAND_DETAILS = [
  { caption: "חציל מטוגן", alt: "מגש של פרוסות חציל מטוגן על הדלפק", x: 33, y: 60 },
  { caption: "ביצים חומות", alt: "מגש של ביצים חומות חצויות", x: 63, y: 55 },
  { caption: "סלט קצוץ", alt: "מגש של סלט ירקות קצוץ דק", x: 89, y: 47 },
  { caption: "פיתות", alt: "ערימת פיתות על הדלפק", x: 70, y: 23 },
];

// What people ask at the counter.
const FAQ = [
  {
    question: "הסביח צמחוני?",
    answer: "כן. אין בדוכן בשר ואין דגים. מי שמבקש בלי ביצה מקבל מנה טבעונית.",
  },
  {
    question: "יש מנה בלי גלוטן?",
    answer:
      "הפיתה עשויה מקמח חיטה, ואפשר לבקש את המילוי בצלחת, בלי פיתה. הכל מוכן ליד הפיתות, ולכן המנות לא מתאימות לחולי צליאק.",
  },
  {
    question: "הסביח חריף?",
    answer: "לא. מי שרוצה חריף מבקש סחוג, ומי שלא אוהב עמבה מבקש בלי.",
  },
  {
    question: "יש לדוכן תעודת כשרות?",
    answer: "לא. לדוכן אין תעודת כשרות.",
  },
];

const sectionTitle = "font-display text-[3rem] leading-none font-bold text-aubergine";
const columnTitle = "font-display text-[2.4rem] leading-none font-bold text-aubergine";

export default function HomePage() {
  return (
    <main>
      <h1 className="sr-only">הסביח של פוקוס, דוכן סביח ברמת גן</h1>

      <HeroScene
        manifest={heroManifest as HeroManifest}
        heading="ככה אני בונה סביח"
        order={BUILD_ORDER}
        notes={INGREDIENT_NOTES}
      />

      <div className="mx-auto mt-10 grid max-w-6xl gap-12 px-4 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <section id="board" aria-labelledby="board-title">
          <h2 id="board-title" className={sectionTitle}>
            מחירון
          </h2>
          <div className="board mt-4">
            <div className="board-face px-5 py-6 sm:px-8">
              <Suspense fallback={<BoardSkeleton />}>
                <PriceBoard />
              </Suspense>
            </div>
          </div>
          <Link href="/menu" className="btn mt-5">
            לתפריט
          </Link>
        </section>

        <div>
          <section id="hours" aria-labelledby="hours-title" className="scroll-mt-6">
            <Image
              src={standPhoto}
              alt="הדלפק של הדוכן: מגשי חציל מטוגן, ביצים חומות וסלט קצוץ, ערימת פיתות ובקבוק עמבה, מעל מרצפות סגולות"
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="h-auto w-full rounded-site"
            />
            <h2 id="hours-title" className={`mt-6 ${columnTitle}`}>
              שעות פתיחה
            </h2>
            <ul className="mt-3">
              {OPENING_HOURS.map((row) => (
                <li key={row.days} className="flex items-baseline gap-3 py-1">
                  <span className="font-semibold">{row.days}</span>
                  <span aria-hidden="true" className="leader" />
                  {row.hours ? (
                    <Time className="font-display text-[1.7rem] leading-tight font-bold text-aubergine tabular-nums">
                      {row.hours}
                    </Time>
                  ) : (
                    <span className="font-display text-[1.7rem] leading-tight font-bold text-aubergine">סגור</span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section id="location" aria-labelledby="location-title" className="mt-10 scroll-mt-6">
            <h2 id="location-title" className={columnTitle}>
              מיקום
            </h2>
            <p className="mt-3">הדוכן עומד במתחם הבורסה ברמת גן.</p>
            <a href={MAPS_URL} className="btn mt-4">
              פתיחה ב-Google Maps
            </a>
          </section>
        </div>
      </div>

      <section id="order" aria-labelledby="order-title" className="mx-auto mt-20 max-w-6xl scroll-mt-6 px-4 sm:px-8">
        <h2 id="order-title" className={sectionTitle}>
          הזמנות
        </h2>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <OrderBoard title="בדוכן">
            <p>
              מזמינים ומשלמים בדלפק, והסביח מוכן מולכם תוך כמה דקות. אפשר לאכול ליד הדוכן או לקחת איתכם.
            </p>
            <p>אין משלוחים, וכל ההזמנות נעשות בדוכן עצמו.</p>
          </OrderBoard>
          <OrderBoard title="מגשי אירוח">
            <p>לאירוח במשרד או בבית אני מכינה מגשים של חצאי פיתה עם המילוי של הסביח.</p>
            <p>מזמינים בדוכן לפחות יומיים לפני האירוע, ואוספים מהדוכן בשעה שקבענו.</p>
          </OrderBoard>
        </div>
      </section>

      <section
        id="story"
        aria-labelledby="story-title"
        className="mx-auto mt-20 grid max-w-6xl scroll-mt-6 gap-8 px-4 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14"
      >
        <div>
          <h2 id="story-title" className={sectionTitle}>
            אני מיכל
          </h2>
          <p className="mt-4 text-lg">
            את הסביח בדוכן אני מכינה בעצמי, אחד אחד, מול מי שהזמין. בחרתי בסביח כי זו ארוחה שלמה בתוך פיתה
            אחת, ואפשר לבנות אותה בתוך דקה. הביצים החומות מתבשלות אצלי כל הלילה, ואת החציל אני מטגנת כל בוקר
            לפני שאני פותחת את הדוכן.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4">
          {STAND_DETAILS.map((detail) => (
            <li key={detail.caption}>
              <StandDetail {...detail} />
            </li>
          ))}
        </ul>
      </section>

      <section id="faq" aria-labelledby="faq-title" className="mx-auto mt-20 max-w-6xl scroll-mt-6 px-4 sm:px-8">
        <h2 id="faq-title" className={sectionTitle}>
          שאלות נפוצות
        </h2>
        <div className="mt-5 grid gap-x-14 gap-y-7 md:grid-cols-2">
          {FAQ.map((item) => (
            <div key={item.question}>
              <h3 className="text-xl font-semibold text-aubergine">{item.question}</h3>
              <p className="mt-1">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

/** A small board at the stand, built like the price board. */
function OrderBoard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="board h-full">
      <div className="board-face h-full space-y-2 px-5 py-6 sm:px-7">
        <h3 className="font-display text-[2.2rem] leading-none font-bold text-tile">{title}</h3>
        {children}
      </div>
    </div>
  );
}

/** One close-up of the counter: a square crop of the stand photo, zoomed in around (x, y). */
function StandDetail({ caption, alt, x, y }: { caption: string; alt: string; x: number; y: number }) {
  const crop = { objectPosition: `${x}% ${y}%`, transformOrigin: `${x}% ${y}%`, transform: "scale(2.5)" } as CSSProperties;
  return (
    <figure>
      <div className="relative aspect-square overflow-hidden rounded-site">
        <Image src={standPhoto} alt={alt} fill sizes="(min-width: 1024px) 1100px, 190vw" className="object-cover" style={crop} />
      </div>
      <figcaption className="mt-2 font-display text-[1.6rem] leading-none font-bold text-aubergine">{caption}</figcaption>
    </figure>
  );
}

/** Every dish that is available now, with its price. It arrives from Supabase after the rest of the page. */
async function PriceBoard() {
  const menu = await getMenu();

  if (menu.error) {
    return <MenuMessage title="שגיאה בטעינת התפריט" text="התפריט לא נטען כרגע. נסו לרענן את העמוד בעוד דקה." />;
  }

  const dishes = menu.items.filter((item) => item.available).sort(byCategory);

  if (dishes.length === 0) {
    return <MenuMessage title="אין כרגע מנות בתפריט" text="נסו לרענן את העמוד בעוד כמה דקות." />;
  }

  return <BoardRows dishes={dishes} />;
}
