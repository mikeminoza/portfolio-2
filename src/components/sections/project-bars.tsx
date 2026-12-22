"use client";

import { useState } from "react";
import { ProjectBadge } from "@/components/projects/project-badge";
import { ProjectImage, hasProjectImage } from "@/components/projects/project-image";
import { Headline } from "@/components/ui/headline";
import { Icon } from "@/components/ui/icons";
import { PageLink } from "@/components/ui/page-link";
import type { Project } from "@/lib/content";
import { toneStyle } from "@/lib/tones";
import styles from "./project-bars.module.css";

/**
 * The headline and the project index under it. One bar is always open, so
 * there is real work on screen before anyone moves; pointing at or tabbing to
 * another opens that one, and the headline's full stop takes its colour.
 */
export function ProjectBars({
  headline,
  projects,
  base = "",
  children,
}: {
  headline: string;
  projects: Project[];
  /** The page the projects are on, when it isn’t this one. */
  base?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(0);

  return (
    <div className={styles.opening}>
      <div className={styles.say}>
        <Headline text={headline} color={projects[open]?.color} />
        <div className={styles.aside}>{children}</div>
      </div>

      <ul
        className={styles.bars}
        aria-label="Projects"
        style={{ "--bars": projects.length } as React.CSSProperties}
      >
        {projects.map((project, index) => (
          <li
            key={project.slug}
            data-open={open === index || undefined}
            className={styles.bar}
            style={{ "--n": index } as React.CSSProperties}
          >
            <PageLink
              href={`${base}#${project.slug}`}
              className={`tone ${styles.link}`}
              style={toneStyle(project.color)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setOpen(index);
              }}
              onFocus={() => setOpen(index)}
            >
              <span className={styles.top}>
                <span className={styles.name}>{project.title}</span>
                <ProjectBadge kind={project.kind} size="sm" className={styles.badge} />
              </span>

              <span aria-hidden className={styles.preview}>
                <span className={styles.caption}>
                  {project.caption}
                  <Icon name="arrow" className={styles.arrow} />
                </span>
                {hasProjectImage(project) ? (
                  <span className={styles.shot}>
                    <ProjectImage
                      project={project}
                      width={1200}
                      height={750}
                      sizes="(min-width: 60rem) 42vw, 90vw"
                      priority={index === 0 ? "high" : "low"}
                    />
                  </span>
                ) : (
                  <span className={styles.features}>
                    {project.features.map((feature) => (
                      <span key={feature}>{feature}</span>
                    ))}
                  </span>
                )}
              </span>
            </PageLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
