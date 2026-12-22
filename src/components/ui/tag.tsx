import { cn } from "@/lib/utils";

type TagSize = "sm" | "md";
type TagTone = "muted" | "accent";
/**
 * `plain` is content — stack items, skills, suggestions: a quiet rounded chip.
 * `label` is status rather than content (the project kind, an honour): tinted
 * and semibold, so it reads as a property of the item rather than one of its
 * contents.
 */
type TagTreatment = "plain" | "label";

const SIZES: Record<TagSize, string> = {
  sm: "px-2.5 py-0.5 text-xs",
  md: "px-3 py-1 text-[0.8125rem]",
};

const TONES: Record<TagTreatment, Record<TagTone, string>> = {
  plain: {
    muted: "border-border bg-surface text-muted",
    accent: "border-accent bg-surface text-accent",
  },
  label: {
    muted: "border-border bg-background text-foreground",
    accent: "border-accent/30 bg-accent/10 text-accent",
  },
};

export type TagProps = {
  children: React.ReactNode;
  size?: TagSize;
  tone?: TagTone;
  treatment?: TagTreatment;
  /** Adds hover affordance. Set it when the tag is inside a button or link. */
  interactive?: boolean;
  className?: string;
};

/**
 * The one chip used for stack items, skills, suggestions and status badges.
 * Previously hand-rolled in six places with slightly different padding each
 * time.
 */
export function Tag({
  children,
  size = "md",
  tone = "muted",
  treatment = "plain",
  interactive = false,
  className,
}: TagProps) {
  return (
    <span
      className={cn(
        "inline-block whitespace-nowrap rounded-full",
        treatment === "plain" && cn("border font-medium", SIZES[size]),
        treatment === "label" &&
          cn(
            "border font-semibold",
            size === "sm" ? "px-2.5 py-0.5 text-[0.6875rem]" : "px-3 py-1 text-xs",
          ),
        TONES[treatment][tone],
        interactive && "transition-colors hover:border-accent hover:text-accent",
        className,
      )}
    >
      {children}
    </span>
  );
}
