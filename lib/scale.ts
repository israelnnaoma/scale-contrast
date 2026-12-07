/* Modular type scale: nine steps from xs to 5xl around a base size. */

export const STEPS = [
  [-2, "xs"],
  [-1, "sm"],
  [0, "base"],
  [1, "lg"],
  [2, "xl"],
  [3, "2xl"],
  [4, "3xl"],
  [5, "4xl"],
  [6, "5xl"],
] as const;

export const RATIOS = [
  { value: 1.067, label: "Minor second 1.067" },
  { value: 1.125, label: "Major second 1.125" },
  { value: 1.2, label: "Minor third 1.2" },
  { value: 1.25, label: "Major third 1.25" },
  { value: 1.333, label: "Perfect fourth 1.333" },
  { value: 1.414, label: "Augmented fourth 1.414" },
  { value: 1.5, label: "Perfect fifth 1.5" },
  { value: 1.618, label: "Golden ratio 1.618" },
] as const;

export type FontKey = "body" | "serif" | "mono";

export const FONTS: Record<FontKey, { name: string; stack: string }> = {
  body: { name: "Instrument Sans", stack: '"Instrument Sans", system-ui, sans-serif' },
  serif: { name: "Newsreader", stack: "Newsreader, Georgia, serif" },
  mono: { name: "DM Mono", stack: '"DM Mono", ui-monospace, monospace' },
};

export interface ScaleStep {
  n: number;
  name: string;
  px: number;
  lh: number;
}

export function lineHeightFor(px: number): number {
  if (px <= 20) return 1.5;
  if (px <= 32) return 1.3;
  if (px <= 48) return 1.2;
  return 1.1;
}

export const fmt = (n: number): string => String(+n.toFixed(2));
export const toRem = (px: number): string => String(+(px / 16).toFixed(3));

export function computeScale(base: number, ratio: number): ScaleStep[] {
  return STEPS.map(([n, name]) => {
    const px = base * Math.pow(ratio, n);
    return { n, name, px, lh: lineHeightFor(px) };
  });
}

export function buildCss(base: number, ratio: number, font: FontKey): string {
  const steps = computeScale(base, ratio);
  const lines = steps.map(
    (s) =>
      `  --text-${s.name}: ${toRem(s.px)}rem; /* ${fmt(s.px)}px */\n  --text-${s.name}-lh: ${s.lh};`,
  );
  return `:root {\n  --font-body: ${FONTS[font].stack};\n  --scale-ratio: ${ratio};\n${lines.join("\n")}\n}`;
}
