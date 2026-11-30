import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  trailingSlash: true,
  output: "standalone",
  async rewrites() {
    return [
      { source: "/:path*/:slug.html", destination: "/:path*/:slug/" },
      { source: "/:slug.html", destination: "/:slug/" },
    ];
  },
};

export default nextConfig;
