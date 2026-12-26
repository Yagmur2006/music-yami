import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Arena exposes the development server through a preview subdomain.
  allowedDevOrigins: ["*.e2b.app"],
};

export default nextConfig;
