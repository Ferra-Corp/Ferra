import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    // Team member photos are staff-entered URLs (Cloudinary or elsewhere),
    // not known ahead of time — allow any https host rather than guessing one.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
}

export default nextConfig
