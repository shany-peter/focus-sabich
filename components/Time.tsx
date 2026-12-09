/** Hours like 11:00-21:00: left to right, and never split across two lines. */
export function Time({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span dir="ltr" className={`whitespace-nowrap ${className}`}>
      {children}
    </span>
  );
}
