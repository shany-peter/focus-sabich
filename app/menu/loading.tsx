import { BoardSkeleton } from "@/components/MenuBoard";

/** The board while the dishes come from Supabase. */
export default function MenuLoading() {
  return (
    <div role="status" aria-label="התפריט נטען" className="board mt-16">
      <div className="board-face px-4 py-6 sm:px-8">
        <BoardSkeleton />
      </div>
    </div>
  );
}
