import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

const apiOrigin = (
  process.env.API_PROXY_TARGET ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:3000"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  turbopack: {
    root: fileURLToPath(new URL(".", import.meta.url)),
  },
  async rewrites() {
    return [
      // Better Auth runs in the Express API. Proxying it through the frontend
      // keeps the session cookie first-party, which OAuth redirects require.
      {
        source: "/api/auth/:path*",
        destination: `${apiOrigin}/api/auth/:path*`,
      },
    ];
  },
};

export default nextConfig;
