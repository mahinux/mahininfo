import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep metadata in the initial HTML head for browsers and crawlers alike.
  htmlLimitedBots: /.*/,
  // Default Server Actions body limit (~1MB) rejects image uploads before our code runs.
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
