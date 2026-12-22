"use client";

import { useState } from "react";
import Image, { type ImageLoader } from "next/image";
import { urlFor } from "@/sanity/image";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/content";

/** Whether this project has any artwork to show. */
export function hasProjectImage(project: Project) {
  return Boolean(project.cover || project.staticCover);
}

/**
 * A project's picture, from whichever source exists.
 *
 * Sanity wins when a cover is set — it gives hotspot-aware crops through the
 * CDN. Otherwise the checked-in screenshot in `/public/projects` is used, so
 * the site still shows artwork before the CMS is connected.
 *
 * A picture that fails to load gives way to the next source, then the title.
 */
export function ProjectImage({
  project,
  width,
  height,
  sizes,
  priority,
  className,
}: {
  project: Project;
  width: number;
  height: number;
  sizes: string;
  /**
   * For images on the first screen: `high` for the one that shows, `low` for
   * those hidden until asked for. Leave unset further down the page.
   */
  priority?: "high" | "low";
  className?: string;
}) {
  /** How many of the sources below have failed. */
  const [failures, setFailures] = useState(0);

  const { cover } = project;
  const sources: { src: string; alt: string; loader?: ImageLoader }[] = [];
  if (cover) {
    const alt = cover.alt ?? `${project.title} screenshot`;
    const crop = (size: number) =>
      urlFor(cover).width(size).height(Math.round((size * height) / width));

    // The first thing on screen comes through this site's own address, which
    // saves a phone from setting up a second connection before it can start.
    if (priority === "high") sources.push({ src: crop(1920).quality(90).url(), alt });
    // The rest come straight from the CDN, cropped to each size there.
    sources.push({ src: urlFor(cover).url(), alt, loader: ({ width: size }) => crop(size).url() });
  }
  if (project.staticCover) sources.push(project.staticCover);
  const source = sources[failures];

  if (!source) {
    return (
      <span className="grid aspect-[1.6] place-items-center bg-surface p-4 text-foreground text-center text-2xl font-semibold">
        {project.title}
      </span>
    );
  }

  return (
    <Image
      loader={source.loader}
      src={source.src}
      alt={source.alt}
      width={width}
      height={height}
      sizes={sizes}
      loading={priority === "high" ? "eager" : "lazy"}
      fetchPriority={priority}
      // The first picture is there by the first paint, so a preview only gets in its way.
      placeholder={cover?.lqip && priority !== "high" ? "blur" : "empty"}
      blurDataURL={cover?.lqip}
      onError={() => setFailures(failures + 1)}
      className={cn("h-auto w-full object-cover", className)}
    />
  );
}
