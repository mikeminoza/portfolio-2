import { Icon } from "@/components/ui/icons";
import type { ProjectKind } from "@/lib/content";
import { cn } from "@/lib/utils";

const KINDS = {
  professional: { label: "Professional", icon: "work" },
  personal: { label: "Personal", icon: "person" },
} as const satisfies Record<ProjectKind, { label: string; icon: string }>;

/**
 * Whether a project shipped for an employer or client, or was built on his own
 * time. Comes from `kind` in the CMS.
 *
 * Told apart by word, icon and fill, never by colour alone. It borrows both
 * colours from the project it sits on, so it needs a `tone` ancestor.
 */
export function ProjectBadge({
  kind,
  size = "md",
  className,
}: {
  kind: ProjectKind;
  size?: "sm" | "md";
  className?: string;
}) {
  const { label, icon } = KINDS[kind];

  return (
    <span
      data-kind={kind}
      className={cn(
        "inline-flex w-max items-center gap-1.5 rounded-full border-[1.5px] border-(--ink) font-medium whitespace-nowrap",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3.5 py-1.5 text-[0.9375rem]",
        kind === "professional" ? "bg-(--ink) text-(--fill)" : "text-(--ink)",
        className,
      )}
    >
      <Icon name={icon} className={size === "sm" ? "size-3" : "size-4"} />
      {label}
    </span>
  );
}
