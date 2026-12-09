import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "הצהרת נגישות",
  description: "ההתאמות שעשינו באתר ובדוכן, ואיך מדווחים לנו על בעיית נגישות.",
};

// The accessibility statement that Israeli regulation 35ה asks every business website to show:
// the adjustments that were made, and a way to report a problem. A business with 25 employees
// or more also names its accessibility coordinator here. When the stand has a phone number or an
// email for this, add it to the last section.
const SITE_ADJUSTMENTS = [
  "התפריט ושעות הפתיחה כתובים כטקסט ולא כתמונה, כך שתוכנת הקראה יכולה להקריא אותם.",
  "לכל תמונה שמוסרת מידע יש תיאור בטקסט. תמונות שהן קישוט בלבד מסומנות כך שתוכנת ההקראה מדלגת עליהן.",
  'אפשר לעבור בכל האתר עם המקלדת בלבד. מסגרת צבעונית מסמנת את הקישור שאתם עומדים עליו, והקישור "דילוג לתוכן" בראש כל עמוד מוביל ישר לתוכן.',
  "השפה של כל עמוד מוגדרת כעברית, והכותרות מסודרות לפי הסדר, כך שאפשר לדלג ביניהן.",
  "מי שביקש במכשיר שלו להפחית תנועה רואה את העמוד הראשי בלי אנימציה.",
  "האתר מתאים את עצמו למסך של טלפון, ואפשר להגדיל בו את התצוגה עד פי שניים בלי שתוכן נחתך.",
  "הניגודיות בין הטקסט לרקע עומדת ביחס שהתקן דורש.",
];

const sectionTitle = "mt-10 font-display text-[2.4rem] leading-none font-bold text-aubergine";

export default function AccessibilityPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-8">
      <div className="max-w-3xl pt-6">
        <h1 className="font-display text-[3.6rem] leading-none font-bold text-aubergine sm:text-[4.5rem]">
          הצהרת נגישות
        </h1>
        <p className="mt-4 text-lg">
          בנינו את האתר כך שגם אנשים עם מוגבלות יוכלו לקרוא בו את התפריט ואת שעות הפתיחה.
        </p>

        <h2 className={sectionTitle}>ההתאמות באתר</h2>
        <ul className="mt-3 list-disc space-y-2 ps-5 marker:text-tile">
          {SITE_ADJUSTMENTS.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <h2 className={sectionTitle}>בדוכן</h2>
        <p className="mt-3">אם קשה לכם לקרוא את הלוח בדוכן, בקשו ונקריא לכם את התפריט ואת המחירים.</p>

        <h2 className={sectionTitle}>דיווח על בעיית נגישות</h2>
        <p className="mt-3">
          אם משהו באתר או בדוכן לא נגיש לכם, ספרו לנו בדוכן{" "}
          <Link href="/#hours" className="font-semibold text-aubergine underline underline-offset-4">
            בשעות הפתיחה
          </Link>
          , ונטפל בזה. כדי שנוכל לתקן, ציינו באיזה עמוד הייתה הבעיה ובאיזה מכשיר השתמשתם.
        </p>

        <p className="mt-10 text-ink-soft">ההצהרה עודכנה בנובמבר 2026.</p>
      </div>
    </main>
  );
}
