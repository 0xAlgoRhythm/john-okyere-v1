import path from "node:path";
import type { NextConfig } from "next";

// Pin the project root: a stray lockfile in a parent folder otherwise makes
// Next.js (Turbopack and output tracing) treat that folder as the root.
const projectRoot = path.resolve(__dirname);

const nextConfig: NextConfig = {
  turbopack: { root: projectRoot },
  outputFileTracingRoot: projectRoot,
  // PGlite (local dev database) ships WASM and must not be bundled
  serverExternalPackages: ["@electric-sql/pglite"],
  experimental: {
    // 404 page for addresses outside every root layout (site and admin each have their own)
    globalNotFound: true,
  },
  async redirects() {
    return [
      // Old résumé address, still used by the default settings and older links
      {
        source: "/resume.pdf",
        destination: "/resume/resume.pdf",
        permanent: true,
      },
      // Browsers ask for /favicon.ico on every page; the site icon is icon.svg
      { source: "/favicon.ico", destination: "/icon.svg", permanent: true },
      // The gallery moved into the About page ("Moments")
      { source: "/gallery", destination: "/about#moments", permanent: true },
      {
        source: "/:lang(pt|es)/gallery",
        destination: "/:lang/about#moments",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "utfs.io",
      },
      {
        // Vercel Blob uploads from the admin dashboard
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
};

export default nextConfig;
