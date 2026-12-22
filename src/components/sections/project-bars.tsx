"use client";

import { useState } from "react";
import { ProjectBadge } from "@/components/projects/project-badge";
import { ProjectImage, hasProjectImage } from "@/components/projects/project-image";
import { Icon } from "@/components/ui/icons";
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
  children,
}: {
  headline: string;
  projects: Project[];
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(0);
  const words = headline.split(" ");
  const last = words.pop();

  return (
    <div className={styles.opening}>
      <div className={styles.say}>
        <h1 className={styles.headline}>
          {words.map((word, index) => (
            <span key={index} className={styles.word} style={{ "--n": index } as React.CSSProperties}>
              <span>{word}</span>{" "}
            </span>
          ))}
          <span className={styles.word} style={{ "--n": words.length } as React.CSSProperties}>
            <span>
              {last}
              <span className="sr-only">.</span>
              {projects[open] && (
                <span
                  aria-hidden
                  className={`swatch ${styles.stop}`}
                  style={toneStyle(projects[open].color)}
                />
              )}
            </span>
          </span>
        </h1>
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
            <a
              href={`#${project.slug}`}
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
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
