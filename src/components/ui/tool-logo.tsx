import sheet from "@/components/ui/tool-logos.svg";
import type { Logo } from "@/lib/tools";
import { cn } from "@/lib/utils";

/**
 * A technology's logo in the current text colour. Bundled ones come from one
 * cached sheet, so using a logo twice costs nothing and none of the drawings
 * end up in the JavaScript. Uploads from Studio are used as a mask.
 */
export function ToolLogo({ logo, className }: { logo: Logo; className?: string }) {
  if ("src" in logo) {
    const mask = `url("${logo.src}") center / contain no-repeat`;
    return (
      <span
        aria-hidden
        className={cn("inline-block size-5 shrink-0 bg-current", className)}
        style={{ mask, WebkitMask: mask }}
      />
    );
  }

  return (
    <svg aria-hidden fill="currentColor" className={cn("size-5 shrink-0", className)}>
      <use href={`${sheet.src}#${logo.symbol}`} />
    </svg>
  );
}
