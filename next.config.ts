import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  // bilingual 404 page shared by both locale root layouts (src/app/global-not-found.tsx)
  experimental: { globalNotFound: true },
};

export default nextConfig;
