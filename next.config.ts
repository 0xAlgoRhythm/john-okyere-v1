import path from "node:path"
import type { NextConfig } from "next"

// Pin the project root: a stray lockfile in a parent folder otherwise makes
// Next.js (Turbopack and output tracing) treat that folder as the root.
const projectRoot = path.resolve(__dirname)

const nextConfig: NextConfig = {
	turbopack: { root: projectRoot },
	outputFileTracingRoot: projectRoot,
	// PGlite (local dev database) ships WASM and must not be bundled
	serverExternalPackages: ["@electric-sql/pglite"],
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
}

export default nextConfig
