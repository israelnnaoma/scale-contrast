/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: GitHub Pages serves the generated files from /docs.
  output: "export",
  distDir: "docs",
  basePath: process.env.BASE_PATH ?? "/scale-contrast",
  turbopack: {
    root: __dirname,
  },
  images: { unoptimized: true },
};

module.exports = nextConfig;
