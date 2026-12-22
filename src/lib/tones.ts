/**
 * Project colours.
 *
 * Each project owns one colour, set in Studio. Everything else is worked out
 * from it: whether text on top is dark or light, and a lifted version for the
 * dark theme when the colour would otherwise sink into the page.
 */

/** For projects with no colour in Studio or the bundled content, in sort order. */
const CYCLE = [
  "#8fd3b6", "#1f3f8f", "#f4a7b9", "#234034", "#ffb454", "#c7c2f2",
  "#0f7173", "#f7d9c4", "#7a1f3d", "#b5d334", "#2e86ab", "#3d2c2e",
];

export const nextColor = (index: number) => CYCLE[index % CYCLE.length];

/** WCAG relative luminance of a six-digit hex colour. */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const contrast = (a: number, b: number) =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

const INK = "#111016";
const DARK_PAGE = luminance("#131217");

/** Custom properties read by the `tone` utility in globals.css. */
export function toneStyle(color: string): React.CSSProperties {
  const light = luminance(color);
  const [onBlack, onWhite] = [contrast(light, 0), contrast(light, 1)];
  const darkText = onBlack >= onWhite;
  // Mid-tones need every bit of contrast, so theirs is plain black or white:
  // one of the two always clears 4.5:1.
  const roomy = Math.max(onBlack, onWhite) > 6.5;

  return {
    "--tone": color,
    // A little of the colour in its own text, so black never sits flat on it.
    "--tone-ink": roomy
      ? `color-mix(in oklab, ${color} 10%, ${darkText ? INK : "#fff"})`
      : darkText
        ? "#000"
        : "#fff",
    ...(contrast(light, DARK_PAGE) < 1.25 && {
      "--tone-dark": `color-mix(in oklab, ${color} 84%, #cdbcff)`,
    }),
  } as React.CSSProperties;
}
