import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    // Only Cloudinary images go through Next's resizer. Allowing any host let
    // anyone make this server download and resize arbitrary images (memory
    // spikes). Photos from other hosts render unoptimized instead; see
    // isOptimizableImage in lib/utils.ts.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
}

export default nextConfig
