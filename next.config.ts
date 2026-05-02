import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
