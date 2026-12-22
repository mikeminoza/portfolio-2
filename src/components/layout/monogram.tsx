import { cn } from "@/lib/utils";

export const mark = "M0 26 9 2h8l2 12L29 2h8l-1 24h-8l1-12-10 12h-5l-2-12-4 12Z";

export function Monogram({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 37 28" fill="currentColor" className={cn("h-7", className)}>
      <path d={mark} />
    </svg>
  );
}
