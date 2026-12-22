"use client";

import { useLenis } from "lenis/react";
import { MoreProjects } from "@/components/projects/more-projects";
import { ProjectBadge } from "@/components/projects/project-badge";
import { ProjectImage, hasProjectImage } from "@/components/projects/project-image";
import { Icon } from "@/components/ui/icons";
import { ToolLogo } from "@/components/ui/tool-logo";
import type { Project } from "@/lib/content";
import { toneStyle } from "@/lib/tones";
import type { Logo } from "@/lib/tools";
import styles from "./projects-section.module.css";

/**
 * One project, one screen, one colour. On a large screen each panel sticks
 * and the next slides over it while it settles back; elsewhere they follow
 * one another down the page. Projects that aren't featured are listed after.
 */
export function ProjectsSection({
  projects: all,
  heading,
  moreHeading,
  logos,
}: {
  projects: Project[];
  heading: string;
  moreHeading: string;
  /** By the name each project's stack uses. */
  logos: Record<string, Logo>;
}) {
  const projects = all.filter(({ featured }) => featured);
  const lenis = useLenis();

  /*
   * A panel stays "on screen" to the browser while another covers it, so
   * tabbing back up would move focus somewhere hidden. Bring the panel back.
   */
  const reveal = (panel: HTMLElement, slug: string) => {
    const anchor = document.getElementById(slug);
    if (!anchor || getComputedStyle(panel).position !== "sticky") return;
    const { top } = anchor.getBoundingClientRect();
    if (Math.abs(top) < window.innerHeight / 10) return;
    if (lenis) lenis.scrollTo(anchor, { immediate: true, force: true });
    else anchor.scrollIntoView();
  };

  return (
    <section
      id="work"
      data-section
      aria-label={heading}
      style={
        { timelineScope: projects.map((_, index) => `--panel-${index}`).join(", ") } as React.CSSProperties
      }
    >
      {/* Panels stick within this, so the last one leaves before the list. */}
      <div className={styles.panels}>
        {projects.map((project, index) => (
          <Panel
            key={project.slug}
            project={project}
            logos={logos}
            index={index}
            last={index === projects.length - 1}
            onReveal={(panel) => reveal(panel, project.slug)}
          />
        ))}
      </div>
      <MoreProjects
        projects={all.filter(({ featured }) => !featured)}
        heading={moreHeading}
        logos={logos}
      />
    </section>
  );
}

function Panel({
  project,
  logos,
  index,
  last,
  onReveal,
}: {
  project: Project;
  logos: Record<string, Logo>;
  index: number;
  last: boolean;
  onReveal: (panel: HTMLElement) => void;
}) {
  const { slug, title, caption, role, year, kind, stack, demo, repo, features } = project;

  return (
    <>
      {/* Links land here: the panel itself is sticky and has no fixed place. */}
      <div id={slug} data-project />
      <article
        aria-labelledby={`${slug}-title`}
        className={styles.panel}
        style={
          {
            "--own": `--panel-${index}`,
            "--next": `--panel-${index + 1}`,
          } as React.CSSProperties
        }
        data-last={last || undefined}
        onFocus={(event) => {
          if (event.target.matches(":focus-visible")) {
            // After the browser’s own scroll to the link, which comes later.
            const panel = event.currentTarget;
            requestAnimationFrame(() => onReveal(panel));
          }
        }}
      >
        <div className={`tone ${styles.sheet}`} style={toneStyle(project.color)}>
          <header className={styles.head}>
            <h2 id={`${slug}-title`} className={styles.title}>
              <span>{title}</span>
            </h2>
            <ProjectBadge kind={kind} className={styles.badge} />
          </header>

          <div className={styles.words}>
            <p>{caption}</p>

            <dl className={styles.facts}>
              <div>
                <dt>Role</dt>
                <dd>{role}</dd>
              </div>
              <div>
                <dt>When</dt>
                <dd>{year}</dd>
              </div>
              <div>
                <dt>Built with</dt>
                <dd>
                  <ul className={styles.stack}>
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
                </dd>
              </div>
            </dl>

            {(demo || repo) && (
              <p className={styles.links}>
                {demo && (
                  <a href={demo} target="_blank" rel="noreferrer">
                    Open {title}
                    <Icon name="upRight" className="size-4" />
                  </a>
                )}
                {repo && (
                  <a href={repo} target="_blank" rel="noreferrer">
                    Read the code
                  </a>
                )}
              </p>
            )}
          </div>

          {hasProjectImage(project) ? (
            <div className={styles.shot}>
              <ProjectImage
                project={project}
                width={1600}
                height={1000}
                sizes="(min-width: 60rem) 62vw, 95vw"
              />
            </div>
          ) : (
            <ul className={styles.features} aria-label="What it covers">
              {(features.length ? features : stack).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          )}
        </div>
      </article>
    </>
  );
}
