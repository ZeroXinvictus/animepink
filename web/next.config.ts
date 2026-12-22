import path from "node:path";
import type { NextConfig } from "next";

const malzApi = (process.env.malzApi || "http://localhost:4174").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(process.cwd())
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${malzApi}/api/:path*`
      }
    ];
  }
};

export default nextConfig;
