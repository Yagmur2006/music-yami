import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Arena exposes the development server through a preview subdomain.
  allowedDevOrigins: ["*.e2b.app", "127.0.0.1", "localhost"],
};

export default nextConfig;
