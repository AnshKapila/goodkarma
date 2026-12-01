import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Cart/checkout responses are per-shopper: never let a CDN or browser cache them.
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store, max-age=0" }],
      },
    ];
  },
  async redirects() {
    return [
      {
        // One canonical domain: www.begoodweargood.com → begoodweargood.com
        source: "/:path*",
        has: [{ type: "host", value: "www.begoodweargood.com" }],
        destination: "https://begoodweargood.com/:path*",
        permanent: true,
      },
      {
        source: "/certifications",
        destination: "/educate/certifications",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
