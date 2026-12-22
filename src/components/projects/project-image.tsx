"use client";

import { useState } from "react";
import Image, { type ImageLoader } from "next/image";
import { urlFor } from "@/sanity/client";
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
 * Failed remote requests can still use the bundled photo or a title.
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
  const [failed, setFailed] = useState<"remote" | "local" | null>(null);
  const cover = failed ? null : project.cover;
  const source = cover
    ? { src: urlFor(cover).url(), alt: cover.alt ?? `${project.title} screenshot` }
    : project.staticCover;

  // Let the CDN crop each responsive size once. Local screenshots still
  // use Next's built-in optimizer.
  const loader: ImageLoader | undefined = cover
    ? ({ width: size }) =>
        urlFor(cover).width(size).height(Math.round((size * height) / width)).url()
    : undefined;

  if (!source || failed === "local") {
    return (
      <span className="grid aspect-[1.6] place-items-center bg-surface p-4 text-foreground text-center text-2xl font-semibold">
        {project.title}
      </span>
    );
  }

  return (
    <Image
      loader={loader}
      src={source.src}
      alt={source.alt}
      width={width}
      height={height}
      sizes={sizes}
      loading={priority === "high" ? "eager" : "lazy"}
      fetchPriority={priority}
      placeholder={cover?.lqip ? "blur" : "empty"}
      blurDataURL={cover?.lqip}
      onError={() => setFailed(cover ? "remote" : "local")}
      className={cn("h-auto w-full object-cover", className)}
    />
  );
}
