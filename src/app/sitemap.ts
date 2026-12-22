import type { MetadataRoute } from "next";
import { getLastEdit, getServices } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

/**
 * The pages with an address of their own. Sections and projects are anchors on
 * the homepage, which a sitemap can't list, and the Studio is left out on
 * purpose.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ visible }, lastModified] = await Promise.all([getServices(), getLastEdit()]);

  return [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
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
