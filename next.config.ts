import type { NextConfig } from "next"

const nextConfig: NextConfig = {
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
