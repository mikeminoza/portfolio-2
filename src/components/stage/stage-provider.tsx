"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type StageProject = { slug: string; title: string; color: string };

type StageValue = {
  /** Section under the middle of the screen; `null` before hydration. */
  section: string | null;
  /** Project under the middle of the screen, while in the work section. */
  project: StageProject | null;
  /** The way the page moved to reach it: 1 down, -1 up. */
  direction: 1 | -1;
  projects: StageProject[];
};

/** How long a project holds the middle before it counts, so a fast scroll past
    several names only the one it stops at. */
const SETTLE_MS = 120;

const StageContext = createContext<StageValue | null>(null);

/**
 * What the visitor is looking at right now. The header names the project on
 * screen and the assistant offers questions about it, so both read it here.
 *
 * Measured on scroll rather than with IntersectionObserver: a jump straight
 * from one stacked panel to another crosses no threshold, and the header
 * would keep the old project's name. Panels are sticky and report where they
 * are stuck, so projects are found by the anchor that sits before each one.
 */
export function StageProvider({
  projects,
  children,
}: {
  projects: StageProject[];
  children: React.ReactNode;
}) {
  const [section, setSection] = useState<string | null>(null);
  const [stop, setStop] = useState<{ slug: string | null; direction: 1 | -1 }>({
    slug: null,
    direction: 1,
  });

  useEffect(() => {
    let frame = 0;
    let timer = 0;
    let next: string | null = null;
    let settledAt = window.scrollY;

    const settle = () => {
      const direction = window.scrollY < settledAt ? -1 : 1;
      const slug = next;
      settledAt = window.scrollY;
      setStop((last) => (last.slug === slug ? last : { slug, direction }));
    };

    const measure = () => {
      frame = 0;
      const line = window.innerHeight / 2;
      const last = (selector: string) =>
        [...document.querySelectorAll<HTMLElement>(selector)].findLast(
          (element) => element.getBoundingClientRect().top <= line,
        );

      const { scrollHeight } = document.documentElement;
      const atEnd = window.scrollY + window.innerHeight >= scrollHeight - 2;
      const current = atEnd ? "contact" : (last("[data-section]")?.id ?? null);

      setSection(current);

      const slug = current === "work" ? (last("[data-project]")?.id ?? null) : null;
      if (slug === next) return;
      next = slug;
      clearTimeout(timer);
      timer = window.setTimeout(settle, SETTLE_MS);
    };

    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const value = useMemo(
    () => ({
      section,
      project: projects.find((project) => project.slug === stop.slug) ?? null,
      direction: stop.direction,
      projects,
    }),
    [section, stop, projects],
  );

  return <StageContext.Provider value={value}>{children}</StageContext.Provider>;
}

export function useStage(): StageValue {
  const value = useContext(StageContext);
  if (!value) throw new Error("useStage must be used inside <StageProvider>");
  return value;
}
