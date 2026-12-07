# Scale and Contrast

A small single-page tool for interface designers. Pick a type scale, check a color pair against WCAG, and see both on a 1440px page.

**Live:** https://israelnnaoma.github.io/scale-contrast/

## What it does

- **Type scale:** choose a base size (12 to 24px), a ratio (minor second to golden ratio) and a typeface. It shows nine steps from `xs` to `5xl` with px and rem values, and gives you the CSS variables to copy.
- **Contrast checker:** enter a text color and a background. It reports the WCAG contrast ratio, five pass or fail checks, and the nearest passing text color for AA and AAA, which you can apply with one click.
- **1440px proof:** a mock page at 1440px wide that updates live with your scale and colors, scaled to fit your screen.

## WCAG thresholds used

| Check | Required ratio | Success criterion |
| --- | --- | --- |
| Normal text, AA | 4.5:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| Large text, AA | 3:1 | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| Normal text, AAA | 7:1 | [1.4.6 Contrast (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html) |
| Large text, AAA | 4.5:1 | [1.4.6 Contrast (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html) |
| UI components and graphics, AA | 3:1 | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) |

Large text means at least 18pt (24px), or 14pt (about 18.66px) bold. Ratios are not rounded when checked, so 4.499:1 fails the 4.5:1 threshold, as WCAG requires. The displayed ratio is truncated, not rounded, for the same reason.

## Run it

There is no build step. Open `index.html` in a browser. Fonts load from Google Fonts.

## Built with

Made in an evening with Claude. Plain HTML, CSS and JavaScript, no dependencies.
