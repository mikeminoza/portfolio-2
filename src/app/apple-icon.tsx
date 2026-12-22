import { mark } from "@/components/layout/monogram";
import { ImageResponse } from "next/og";
import { brand } from "@/lib/site";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export const alt = "M monogram";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: brand.background,
        }}
      >
        <svg width="135" height="95" viewBox="0 0 37 28">
          <path fill={brand.foreground} d={mark} />
        </svg>
      </div>
    ),
    size,
  );
}
