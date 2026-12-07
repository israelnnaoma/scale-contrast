// next build writes the static export to docs/ (see next.config.js).
// GitHub Pages runs Jekyll by default, which skips folders that start with "_".
// An empty .nojekyll file turns that off so /_next/ assets are served.
import { writeFileSync, existsSync } from "node:fs";

if (!existsSync("docs/index.html")) {
  console.error("docs/index.html is missing. Did next build run?");
  process.exit(1);
}
writeFileSync("docs/.nojekyll", "");
console.log("docs/ ready for GitHub Pages");
