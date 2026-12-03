import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Minimal self-contained server bundle for the Docker image (.next/standalone).
  output: "standalone",

  // The citycalls/ parent folder has its own package-lock.json; pin the
  // workspace root to this app so Turbopack/tracing don't pick the parent.
  outputFileTracingRoot: path.join(__dirname),
  turbopack: {
    root: path.join(__dirname),
  },

  // Root-level .txt / .xml / .html files uploaded in Admin → Advanced SEO
  // (e.g. /llms.txt). "afterFiles": public/ files and the site's own
  // robots.txt / sitemap.xml win; this runs before the /[slug] pages.
  async rewrites() {
    return {
      beforeFiles: [],
      // One rule per type: a group inside the pattern breaks Next's matching.
      afterFiles: ["txt", "xml", "html"].map((ext) => ({
        source: `/:name([a-zA-Z0-9][a-zA-Z0-9._-]*\\.${ext})`,
        destination: "/seo-files/:name",
      })),
      fallback: [],
    };
  },

  // Bundled images/icons rarely change — let browsers keep them for a week
  // instead of re-checking on every visit.
  async headers() {
    return [
      {
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
