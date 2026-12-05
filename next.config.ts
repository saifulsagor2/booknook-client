import type { NextConfig } from "next";
import { API_BASE_URL } from "./src/lib/api";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  async rewrites() {
    if (!API_BASE_URL) {
      return [];
    }

    return [
      {
        source: "/api/books",
        destination: `${API_BASE_URL}/api/books`,
      },
      {
        source: "/api/books/:path*",
        destination: `${API_BASE_URL}/api/books/:path*`,
      },
      {
        source: "/api/borrows",
        destination: `${API_BASE_URL}/api/borrows`,
      },
      {
        source: "/api/borrows/:path*",
        destination: `${API_BASE_URL}/api/borrows/:path*`,
      },
      {
        source: "/api/me",
        destination: `${API_BASE_URL}/api/me`,
      },
      {
        source: "/api/uploads/image",
        destination: `${API_BASE_URL}/api/uploads/image`,
      },
    ];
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
