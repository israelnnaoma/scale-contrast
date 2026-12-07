/* Tonal ramp from one color: 11 steps from 50 (lightest) to 950 (darkest).
   Lightness steps are spaced in OKLCH, a perceptual color space, so each step
   looks evenly spaced. Hue stays fixed; chroma eases off near white and black and
   is reduced further if a shade would fall outside sRGB. */

import { contrastRatio, parseHex, toHex, type RGB } from "@/lib/contrast";

export const STEP_NAMES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

/* Target OKLCH lightness per step (similar spacing to common UI palettes). */
const LIGHTNESS = [0.97, 0.935, 0.88, 0.8, 0.71, 0.62, 0.53, 0.45, 0.37, 0.29, 0.21];

export interface Shade {
  step: number;
  hex: string;
  onWhite: number;
  onBlack: number;
  isBase: boolean;
}

/* sRGB <-> OKLab, from Björn Ottosson's reference formulas. */
const toLinear = (c: number) => {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
};
const fromLinear = (x: number) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);

function rgbToOklch([r, g, b]: RGB): [number, number, number] {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return [L, C, H];
}

function oklchToLinear(L: number, C: number, H: number): [number, number, number] {
  const h = (H * Math.PI) / 180;
  const A = C * Math.cos(h);
  const B = C * Math.sin(h);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inGamut = (rgb: number[]) => rgb.every((v) => v >= -0.0001 && v <= 1.0001);

/* Largest chroma up to `C` that stays inside sRGB at this lightness and hue. */
function fitToSrgb(L: number, C: number, H: number): RGB {
  let lo = 0;
  let hi = C;
  if (!inGamut(oklchToLinear(L, hi, H))) {
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinear(L, mid, H))) lo = mid;
      else hi = mid;
    }
    hi = lo;
  }
  return oklchToLinear(L, hi, H).map((v) => fromLinear(Math.min(1, Math.max(0, v)))) as RGB;
}

export function buildShades(input: string): Shade[] | null {
  const base = parseHex(input);
  if (!base) return null;
  const [L0, C0, H] = rgbToOklch(base);

  // The step whose target lightness is closest to the input keeps the exact input color.
  let baseIndex = 0;
  LIGHTNESS.forEach((l, i) => {
    if (Math.abs(l - L0) < Math.abs(LIGHTNESS[baseIndex] - L0)) baseIndex = i;
  });

  const white: RGB = [255, 255, 255];
  const black: RGB = [0, 0, 0];

  return LIGHTNESS.map((L, i) => {
    let rgb: RGB;
    if (i === baseIndex) {
      rgb = base;
    } else {
      // Ease chroma toward the ends so the lightest and darkest steps stay clean.
      const t = Math.min(1, Math.min(L, 1 - L) / Math.max(0.05, Math.min(L0, 1 - L0)));
      rgb = fitToSrgb(L, C0 * (0.35 + 0.65 * t), H);
    }
    return {
      step: STEP_NAMES[i],
      hex: toHex(rgb),
      onWhite: contrastRatio(rgb, white),
      onBlack: contrastRatio(rgb, black),
      isBase: i === baseIndex,
    };
  });
}

/* Swatch row as SVG markup. Pasting this text into Figma creates editable rectangles. */
export function shadesToSvg(shades: Shade[], name: string): string {
  const w = 96;
  const h = 96;
  const rects = shades
    .map(
      (s, i) =>
        `<g id="${name}-${s.step}"><rect x="${i * w}" y="0" width="${w}" height="${h}" fill="${s.hex}"/></g>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * shades.length}" height="${h}" viewBox="0 0 ${w * shades.length} ${h}">${rects}</svg>`;
}

export function shadesToCss(shades: Shade[], name: string): string {
  return `:root {\n${shades.map((s) => `  --${name}-${s.step}: ${s.hex};`).join("\n")}\n}`;
}
