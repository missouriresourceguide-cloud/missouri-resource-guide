import type { NextConfig } from "next";
import { REMOVED_RESOURCE_REDIRECTS } from "./src/lib/removed-resource-redirects";

const nextConfig: NextConfig = {
  async redirects() {
    return REMOVED_RESOURCE_REDIRECTS.map(([removed, target]) => ({
      source: `/resources/${removed}`,
      destination: `/resources/${target}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
