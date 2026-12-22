"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Monogram } from "@/components/layout/monogram";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useStage } from "@/components/stage/stage-provider";
import { Icon } from "@/components/ui/icons";
import { PageLink } from "@/components/ui/page-link";
import { RollingLabel } from "@/components/ui/rolling-label";
import { useEscapeKey } from "@/hooks/use-escape-key";
import { ease } from "@/lib/motion";
import { toneStyle } from "@/lib/tones";
import { cn } from "@/lib/utils";
import { Z } from "@/lib/z-layers";
import styles from "./site-header.module.css";

export type NavLink = { id: string; label: string; href: string };

/**
 * How much room the links need, judged from their text so the server knows it
 * too: the usual amount, a wide screen, or more than any bar has.
 */
function roomFor(links: NavLink[]) {
  const letters = links.reduce((sum, { label }) => sum + label.length, 0);
  const rem = links.length * 2 + letters * 0.55 + 27;
  if (rem <= 56) return undefined;
  return rem <= 74 ? "wide" : "menu";
}

const hasMoved = () => window.scrollY > 24;

function onScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}

/**
 * Spans the page at the top, then draws in to a floating bar once the page
 * moves, so it stays readable over any project colour. Among the projects,
 * the name gives way to the one on screen and its place in the set.
 */
export function SiteHeader({
  name,
  homeHref,
  links,
  contactButton,
}: {
  name: string;
  /** The top of the homepage. */
  homeHref: string;
  links: NavLink[];
  contactButton: string;
}) {
  const names = name.split(" ");
  const wordmark = names.length > 2 ? `${names[0]} ${names.at(-1)}` : name;

  const { section, project, projects, direction } = useStage();
  const floating = useSyncExternalStore(onScroll, hasMoved, () => false);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEscapeKey(open, () => {
    setOpen(false);
    menuButton.current?.focus();
  });

  const marked = hovered ?? section;

  return (
    <header
      className={cn("pointer-events-none fixed inset-x-0 top-0", styles.header, Z.header)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <nav
        aria-label="Main"
        data-floating={floating || open || undefined}
        data-links={roomFor(links)}
        className={styles.bar}
      >
        <PageLink href={homeHref} aria-label={`${wordmark}, homepage`} className={styles.brand}>
          <Monogram className="h-5 shrink-0" />
          <span aria-hidden className="min-w-0">
            <RollingLabel
              id={project?.slug ?? "name"}
              direction={direction}
              className="items-center gap-2"
            >
              {project ? (
                <>
                  <span className="swatch" style={toneStyle(project.color)} />
                  {project.title}
                  <span className={styles.count}>
                    {projects.indexOf(project) + 1} of {projects.length}
                  </span>
                </>
              ) : (
                wordmark
              )}
            </RollingLabel>
          </span>
        </PageLink>

        <ul className={styles.links} onPointerLeave={() => setHovered(null)}>
          {links.map(({ id, label, href }) => (
            <li key={id}>
              <PageLink
                href={href}
                aria-current={section === id ? "location" : undefined}
                onPointerEnter={() => setHovered(id)}
                className={styles.link}
              >
                {marked === id && (
                  <m.span
                    layoutId="nav-marker"
                    className={styles.marker}
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <span className="relative">{label}</span>
              </PageLink>
            </li>
          ))}
        </ul>

        <div className={styles.actions}>
          <ThemeToggle />
          <a href="#contact" className={styles.talk}>
            {contactButton}
          </a>
          <button
            ref={menuButton}
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(!open)}
            className={styles.menuButton}
          >
            <span className={styles.lines} data-open={open || undefined} />
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <m.ul
              id="menu"
              data-lenis-prevent
              initial={{ opacity: 0, y: -12, clipPath: "inset(0 0 100% 0 round 1.5rem)" }}
              animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0 round 1.5rem)" }}
              exit={{ opacity: 0, y: -12, clipPath: "inset(0 0 100% 0 round 1.5rem)" }}
              transition={{ duration: 0.35, ease }}
              className={styles.menu}
            >
              {[...links, { id: "contact", label: contactButton, href: "#contact" }].map(({ id, label, href }) => (
                <li key={id}>
                  <PageLink
                    href={href}
                    aria-current={section === id ? "location" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {label}
                    <Icon name="arrow" />
                  </PageLink>
                </li>
              ))}
            </m.ul>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
