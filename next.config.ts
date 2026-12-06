import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The product was renamed from DishPatch (page /dispatch) to Dishigen.
      { source: "/dispatch", destination: "/dishigen", permanent: true },
      { source: "/dispatch/:path*", destination: "/dishigen/:path*", permanent: true },
      // The old /onboard form never sent anything; the working form is on /contact.
      { source: "/onboard", destination: "/contact#request", permanent: true },
    ];
  },
};

export default nextConfig;
