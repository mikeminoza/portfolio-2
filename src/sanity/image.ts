import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { dataset, projectId } from "./env";

let cachedBuilder: ReturnType<typeof createImageUrlBuilder> | undefined;

/**
 * Build a CDN URL for a Sanity image. Respects the hotspot set in the Studio,
 * so crops stay sensible at any aspect ratio.
 *
 * Apart from `client.ts` because this also runs in the browser, which has no
 * use for the code that fetches content.
 */
export function urlFor(source: SanityImageSource) {
  cachedBuilder ??= createImageUrlBuilder({ projectId, dataset });
  return cachedBuilder.image(source).auto("format").fit("crop");
}
