import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Photos go through the Next image optimiser (resizing, WebP, caching).
    // Listing photos come from this project's own Supabase storage.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
