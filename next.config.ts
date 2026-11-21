import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Listing photos and avatars are stored in Cloudinary; the default avatar comes from GitHub
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "github.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  experimental: {
    serverActions: {
      // Property forms can send up to 8 images of 5 MB each (the backend's own limits)
      bodySizeLimit: "45mb",
    },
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
