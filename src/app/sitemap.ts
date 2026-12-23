import type { MetadataRoute } from "next";
import { getLastEdit, getProjects, getServices, type Project } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";
import { urlFor } from "@/sanity/image";

/** A project's picture, for image search. Next leaves the escaping to us. */
function picture({ cover, staticCover }: Project) {
  if (cover) return [urlFor(cover).width(1600).url().replaceAll("&", "&amp;")];
  return staticCover ? [absoluteUrl(staticCover.src)] : [];
}

/**
 * The pages with an address of their own. Sections and projects are anchors on
 * the homepage, which a sitemap can't list, and the Studio is left out on
 * purpose.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ visible }, projects, lastModified] = await Promise.all([
    getServices(),
    getProjects(),
    getLastEdit(),
  ]);

  return [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
      images: projects.flatMap(picture),
    },
    ...(visible
      ? [
          {
            url: absoluteUrl("/services"),
            lastModified,
            changeFrequency: "monthly" as const,
            priority: 0.8,
          },
        ]
      : []),
  ];
}
