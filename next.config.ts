import type { NextConfig } from "next";

/**
 * TravelMedSignpost is fully client-side: it is exported as static HTML/JS into `out/` and talks to
 * AI providers directly from the browser (BYOK). There is no app server to send case details to.
 * Security headers (including the CSP) are set by the host; see `render.yaml`.
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
