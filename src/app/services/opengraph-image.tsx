import { getProfile, getServices } from "@/lib/content";
import { cardSize as size, shareCard } from "@/lib/share-card";

export async function generateImageMetadata() {
  const [{ heading }, { name }] = await Promise.all([getServices(), getProfile()]);
  return [{ id: "card", alt: `${heading} — ${name}`, size, contentType: "image/png" }];
}

export default async function OpengraphImage() {
  const [services, profile] = await Promise.all([getServices(), getProfile()]);
  return shareCard(profile, services.heading, `${profile.name}, ${profile.title}`);
}
