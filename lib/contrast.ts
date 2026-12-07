/* WCAG 2.2 relative luminance and contrast ratio, plus a nearest-passing-color search. */

export type RGB = [number, number, number];
type HSL = [number, number, number];

export function parseHex(input: string): RGB | null {
  let s = input.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(s)) return null;
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)) as RGB;
}

export function toHex(rgb: RGB): string {
  return (
    "#" +
    rgb
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function luminance(c: RGB): number {
  const f = (v: number) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}

export function contrastRatio(a: RGB, b: RGB): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** WCAG says computed ratios must not be rounded (4.499 fails 4.5), so truncate for display. */
export function displayRatio(r: number): string {
  return (Math.floor(r * 100) / 100).toFixed(2);
}

function rgbToHsl(c: RGB): HSL {
  const r = c[0] / 255;
  const g = c[1] / 255;
  const b = c[2] / 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const d = mx - mn;
  const l = (mx + mn) / 2;
  let h = 0;
  let s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, s, l];
}

function hslToRgb([h, s, l]: HSL): RGB {
  const k = (1 - Math.abs(2 * l - 1)) * s;
  const x = k * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - k / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [k, x, 0];
  else if (h < 120) [r, g, b] = [x, k, 0];
  else if (h < 180) [r, g, b] = [0, k, x];
  else if (h < 240) [r, g, b] = [0, x, k];
  else if (h < 300) [r, g, b] = [x, 0, k];
  else [r, g, b] = [k, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255].map(Math.round) as RGB;
}

export interface Suggestion {
  rgb: RGB;
  ratio: number;
  /** The current color already meets the target. */
  same?: boolean;
  /** No shade of the hue passes, so black or white is offered. */
  fallback?: boolean;
}

/** Nearest lightness of the same hue and saturation that reaches the target ratio. */
export function nearestPassing(fg: RGB, bg: RGB, target: number): Suggestion {
  const current = contrastRatio(fg, bg);
  if (current >= target) return { rgb: fg, ratio: current, same: true };

  const [h, s, l] = rgbToHsl(fg);
  let best: { rgb: RGB; ratio: number; step: number } | null = null;
  for (const dir of [-1, 1]) {
    for (let i = 1; i <= 200; i++) {
      const nl = l + dir * i * 0.005;
      if (nl < 0 || nl > 1) break;
      const rgb = hslToRgb([h, s, nl]);
      const ratio = contrastRatio(rgb, bg);
      if (ratio >= target) {
        if (!best || i < best.step) best = { rgb, ratio, step: i };
        break;
      }
    }
  }
  if (best) return { rgb: best.rgb, ratio: best.ratio };
  const alt: RGB = luminance(bg) > 0.179 ? [0, 0, 0] : [255, 255, 255];
  return { rgb: alt, ratio: contrastRatio(alt, bg), fallback: true };
}

/** Thresholds from WCAG 2.2 SC 1.4.3, 1.4.6 and 1.4.11. */
export const WCAG_TESTS = [
  { label: "Normal text", level: "AA", needs: "4.5:1", min: 4.5 },
  { label: "Large text", level: "AA", needs: "3:1", min: 3 },
  { label: "Normal text", level: "AAA", needs: "7:1", min: 7 },
  { label: "Large text", level: "AAA", needs: "4.5:1", min: 4.5 },
  { label: "UI and graphics", level: "AA", needs: "3:1", min: 3 },
] as const;
