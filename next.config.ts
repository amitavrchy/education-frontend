import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image (Dockerfile → node server.js).
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Portal data lives in the browser (IndexedDB mock DB), so portal pages are client-rendered behind
    // Suspense. Only validate segments that explicitly opt in with `export const instant`.
    instantInsights: { validationLevel: "manual-warning" },
  },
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
