import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The product was renamed from DishPatch (page /dispatch) to Dishigen.
      { source: "/dispatch", destination: "/dishigen", permanent: true },
      { source: "/dispatch/:path*", destination: "/dishigen/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
