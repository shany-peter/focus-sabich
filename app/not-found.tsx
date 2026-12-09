import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-8">
      <h1 className="font-display text-[3.2rem] leading-none font-bold text-aubergine">העמוד הזה לא קיים</h1>
      <div className="mt-6 flex items-center gap-6">
        <Link href="/menu" className="btn">
          לתפריט
        </Link>
        <Link href="/" className="font-semibold text-aubergine underline underline-offset-4">
          לעמוד הראשי
        </Link>
      </div>
    </main>
  );
}
