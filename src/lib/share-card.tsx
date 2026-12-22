import { ImageResponse } from "next/og";
import { mark } from "@/components/layout/monogram";
import type { Profile } from "@/lib/content";
import { brand } from "@/lib/site";

export const cardSize = { width: 1200, height: 630 };

/** The picture shown when a page is shared: two lines, with his details around them. */
export function shareCard(profile: Profile, title: string, subtitle: string) {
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
          <span
            style={{
              fontSize: title.length > 20 ? 84 : 104,
              fontWeight: 700,
              lineHeight: 1.1,
              textWrap: "balance",
            }}
          >
            {title}
          </span>
          <span
            style={{ fontSize: subtitle.length > 28 ? 48 : 72, color: brand.mutedLight, marginTop: 8 }}
          >
            {subtitle}
          </span>
        </div>

        <div style={{ display: "flex", fontSize: 28, paddingTop: 20, borderTop: "1px solid #e1dfe7" }}>
          {profile.email}
        </div>
      </div>
    ),
    cardSize,
  );
}
