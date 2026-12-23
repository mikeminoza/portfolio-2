"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { ProjectBadge } from "@/components/projects/project-badge";
import { Icon } from "@/components/ui/icons";
import { ToolLogo } from "@/components/ui/tool-logo";
import type { Project } from "@/lib/content";
import { toneStyle } from "@/lib/tones";
import type { Logo } from "@/lib/tools";
import styles from "./more-projects.module.css";

/** Rows shown before the rest fold away, and the fewest worth folding. */
const SHOWN = 8;
const WORTH_FOLDING = 3;

/**
 * Every project that isn't featured, a row each. Pointing at a row grows its
 * coloured square until it fills the row.
 *
 * A long list folds into `<details>`, so the page keeps its length whatever
 * is in the CMS while find-in-page and links still reach the folded rows.
 */
export function MoreProjects({
  projects,
  heading,
  logos,
}: {
  projects: Project[];
  heading: string;
  logos: Record<string, Logo>;
}) {
  const fold = useRef<HTMLDetailsElement>(null);

  const lenis = useLenis();

  /*
   * A link to a folded row, such as "See …" under Experience, can't be
   * scrolled to until the row has a place on the page. Unfold at once, let the
   * page settle around the new height, then go.
   */
  useEffect(() => {
    const follow = (event: MouseEvent) => {
      const details = fold.current;
      const link = event.target instanceof Element && event.target.closest('a[href^="#"]');
      const id = link && link.getAttribute("href")?.slice(1);
      const target = id && document.getElementById(id);
      if (!details || details.open || !target || !details.contains(target)) return;

      event.preventDefault();
      event.stopPropagation();
      details.dataset.instant = "";
      details.open = true;
      history.pushState(null, "", `#${id}`);

      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          delete details.dataset.instant;
          if (lenis) lenis.scrollTo(target, { duration: 0.9 });
          else target.scrollIntoView();
        }),
      );
    };
    document.addEventListener("click", follow, { capture: true });
    return () => document.removeEventListener("click", follow, { capture: true });
  }, [lenis]);

  if (!projects.length) return null;

  const folds = projects.length >= SHOWN + WORTH_FOLDING;
  const shown = folds ? projects.slice(0, SHOWN) : projects;
  const folded = folds ? projects.slice(SHOWN) : [];

  return (
    <div className={styles.more}>
      {/* Marks the end of the featured projects for StageProvider. */}
      <div data-project />
      <h2 className={`section-heading ${styles.heading}`}>{heading}</h2>
      <ul className={styles.list}>
        {shown.map((project) => (
          <Row key={project.slug} project={project} logos={logos} />
        ))}
      </ul>
      {folded.length > 0 && (
        <details ref={fold} className={styles.fold}>
          <summary className={styles.toggle}>
            <span className={styles.closed}>Show {folded.length} more</span>
            <span className={styles.opened}>Show fewer</span>
            <Icon name="plus" className={styles.plus} />
          </summary>
          <ul className={styles.list}>
            {folded.map((project) => (
              <Row key={project.slug} project={project} logos={logos} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Row({ project, logos }: { project: Project; logos: Record<string, Logo> }) {
  const { slug, title, kind, year, stack, demo, repo, color, caption } = project;

  return (
    <li
      id={slug}
      data-reveal
      data-link={Boolean(demo || repo) || undefined}
      className={styles.row}
      style={toneStyle(color)}
    >
      <div>
        <h3 className={styles.name}>
          <span aria-hidden className={`swatch ${styles.square}`} />
          {title}
        </h3>
        <p className={styles.meta}>
          <ProjectBadge kind={kind} size="sm" />
          {year}
        </p>
      </div>

      <div>
        <p className={styles.caption}>{caption}</p>
        <ul aria-label="Built with" className={styles.stack}>
          {stack.map((tool) => {
            const logo = logos[tool];
            return (
              <li key={tool}>
                {logo && <ToolLogo logo={logo} className="size-[1.1em]" />}
                {tool}
              </li>
            );
          })}
        </ul>
      </div>

      {(demo || repo) && (
        <p className={styles.links}>
          {demo && (
            <a href={demo} target="_blank" rel="noreferrer">
              Open<span className="sr-only"> {title}</span>
              <Icon name="upRight" className="size-4" />
            </a>
          )}
          {repo && (
            <a href={repo} target="_blank" rel="noreferrer">
              Code<span className="sr-only"> for {title}</span>
              {!demo && <Icon name="upRight" className="size-4" />}
            </a>
          )}
        </p>
      )}
    </li>
  );
}
