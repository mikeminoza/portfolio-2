import { ImageResponse } from "next/og";
import { mark } from "@/components/layout/monogram";
import { getProfile } from "@/lib/content";
import { brand } from "@/lib/site";

const size = { width: 1200, height: 630 };

/** One image. Generated so its alt text follows the profile. */
export async function generateImageMetadata() {
  const { name, title } = await getProfile();
  return [{ id: "card", alt: `${name} — ${title}`, size, contentType: "image/png" }];
}

export default async function OpengraphImage() {
  const profile = await getProfile();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: brand.backgroundLight,
          color: brand.background,
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <svg width="74" height="56" viewBox="0 0 37 28">
            <path fill={brand.background} d={mark} />
          </svg>
          <span style={{ fontSize: 28 }}>{profile.location}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", letterSpacing: "-0.04em" }}>
          <span style={{ fontSize: 104, fontWeight: 700 }}>{profile.name}</span>
          <span style={{ fontSize: 72, color: brand.mutedLight }}>{profile.title}</span>
        </div>

        <div style={{ display: "flex", fontSize: 28, paddingTop: 20, borderTop: "1px solid #e1dfe7" }}>
          {profile.email}
        </div>
      </div>
    ),
    size,
  );
}
