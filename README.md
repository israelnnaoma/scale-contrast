# ui farm

A small web app for interface designers: find the WCAG criteria a page fails, fix color contrast, build a shade ramp from one color, set a type scale, and see it on a 1440px page.

**Live:** [israelnnaoma.github.io/ui-farm](https://israelnnaoma.github.io/ui-farm/)

## What it does

- **Page audit:** paste a public web address and it runs the page through Google's PageSpeed Insights API with the accessibility category. Failing checks are grouped by the WCAG success criterion they belong to, with the failing elements listed. Color contrast failures have a button that opens the exact colors in the contrast checker.
- **Type scale:** choose a base size (12 to 24px), a ratio (minor second to golden ratio) and a typeface. It shows nine steps from `xs` to `5xl` with px and rem values, and gives you the CSS variables to copy.
- **Contrast checker:** enter a text color and a background. It reports the WCAG contrast ratio, five pass or fail checks, and the nearest passing text color for AA and AAA, which you can apply with one click.
- **Color shades:** give it one color and get eleven shades from 50 (lightest) to 950 (darkest), spaced evenly in OKLCH. Copy a hex, the hex list, CSS variables, or "Copy for Figma", which pastes into Figma as named swatches.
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

## About the page audit

- It calls the PageSpeed Insights API from your browser. The address you enter is sent to Google, which loads the page and runs Lighthouse, so the page must be public. Localhost and pages behind a login will not work.
- Audits go through a small Cloudflare Worker (`worker/index.js`) that holds the PageSpeed Insights key as a secret, so the key never reaches the browser or this repository. The Worker only answers requests from the live site and reuses a page's result for an hour. Its address is set at build time with `NEXT_PUBLIC_AUDIT_ENDPOINT`.
- The mapping from each check to WCAG criteria comes from the [axe-core rule descriptions](https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md). Checks that axe tags as best practice, with no WCAG criterion, are listed separately.
- Automated testing covers only part of WCAG. A clean result does not mean a page conforms. Caption quality, keyboard order and meaningful alt text still need a person.
- Browsers block this call in some sandboxed previews, so use the GitHub Pages version.

## Stack

Same stack as my portfolio: Next.js 16 (App Router), React 19, strict TypeScript, Tailwind CSS v4, ESLint 9. It is a static export, so there is no server.

- `lib/` contrast math, type scale, WCAG mapping, PageSpeed Insights client
- `components/` page sections and a shared provider for colors and scale
- `types/` audit types
- `docs/` the exported site that GitHub Pages serves (generated, committed)

## Run

```bash
npm install
npm run dev        # http://localhost:3000/ui-farm
npm run typecheck
npm run lint
npm run build      # exports to docs/ and adds docs/.nojekyll
```

GitHub Pages is set to deploy from the `main` branch, `/docs` folder. The earlier single-file version is kept in `legacy/index.html`.
