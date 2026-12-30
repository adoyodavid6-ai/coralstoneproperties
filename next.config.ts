import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Uploads go through server actions, which stop at 1 MB unless told otherwise.
  experimental: { serverActions: { bodySizeLimit: "4.4mb" } },
  images: {
    // Photos go through the Next image optimiser (resizing, WebP, caching).
    // Listing photos come from this project's own Supabase storage.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      ...(process.env.NEXT_PUBLIC_SUPABASE_URL
        ? [new URL("/storage/v1/object/public/**", process.env.NEXT_PUBLIC_SUPABASE_URL)]
        : []),
    ],
  },
};

export default nextConfig;
