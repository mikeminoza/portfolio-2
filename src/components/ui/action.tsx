import { cn } from "@/lib/utils";

type ActionVariant = "solid" | "outline";

const VARIANTS: Record<ActionVariant, string> = {
  solid:
    "bg-foreground text-background hover:bg-foreground/85",
  outline:
    "border-2 border-foreground/15 bg-surface text-foreground hover:border-accent hover:text-accent",
};

type CommonProps = {
  children: React.ReactNode;
  variant?: ActionVariant;
  /** Trailing glyph that nudges on hover. */
  arrow?: "right" | "up-right" | "none";
  className?: string;
};

type ActionLinkProps = CommonProps & {
  href: string;
  external?: boolean;
};

type ActionButtonProps = CommonProps & {
  onClick?: () => void;
  type?: "button" | "submit";
  "aria-expanded"?: boolean;
  "aria-label"?: string;
  disabled?: boolean;
};

const BASE =
  "group inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-[0.9375rem] font-semibold transition-[background-color,border-color,color,scale] duration-200 active:scale-[0.97]";

function Arrow({ kind }: { kind: Exclude<CommonProps["arrow"], "none"> }) {
  return (
    <span
      aria-hidden
      className={cn(
        "transition-transform duration-300",
        kind === "right"
          ? "group-hover:translate-x-1"
          : "group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
      )}
    >
      {kind === "right" ? "→" : "↗"}
    </span>
  );
}

/** Primary call to action rendered as a link. */
export function ActionLink({
  children,
  href,
  external = false,
  variant = "outline",
  arrow = "none",
  className,
}: ActionLinkProps) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={cn(BASE, VARIANTS[variant], className)}
    >
      {children}
      {arrow !== "none" && <Arrow kind={arrow} />}
    </a>
  );
}

/** Same shape as {@link ActionLink}, for in-page actions. */
export function ActionButton({
  children,
  onClick,
  type = "button",
  variant = "outline",
  arrow = "none",
  className,
  disabled,
  ...aria
}: ActionButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(BASE, VARIANTS[variant], "disabled:opacity-40", className)}
      {...aria}
    >
      {children}
      {arrow !== "none" && <Arrow kind={arrow} />}
    </button>
  );
}
