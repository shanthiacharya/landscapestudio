import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Suppress hydration warnings caused by browser extensions adding attributes to HTML */
  experimental: {
    suppressHydrationWarning: true,
  },
};

export default nextConfig;
