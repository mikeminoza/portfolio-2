import { getProfile } from "@/lib/content";
import { cardSize as size, shareCard } from "@/lib/share-card";

/** One image. Generated so its alt text follows the profile. */
export async function generateImageMetadata() {
  const { name, title } = await getProfile();
  return [{ id: "card", alt: `${name} — ${title}`, size, contentType: "image/png" }];
}

export default async function OpengraphImage() {
  const profile = await getProfile();
  return shareCard(profile, profile.name, profile.title);
}
