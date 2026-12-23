import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  // អនុញ្ញាតរូបភាពពី Domain ផ្លូវការ (ប្រសិនបើប្រើ next/image)
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "asset-management.ggeargroup.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
    ],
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
