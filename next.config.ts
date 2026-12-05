import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Keep project contributor instructions under team control.
  agentRules: false,
  experimental: {
    agentFeedback: false,
    agentUpgrade: false,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
