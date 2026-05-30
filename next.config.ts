import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "talentwale.com",
        pathname: "/**",
      },
      // Backend uploads served in development
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/uploads/**",
      },
      // Production backend — update with your actual API domain
      {
        protocol: "https",
        hostname: "*.talentwale.com",
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;
