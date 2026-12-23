import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      ...["account", "cart", "checkout", "order-confirmation", "api"].map(segment => ({
        source: "/" + segment + "/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      })),
    ];
  },
  images: {
    // Avoid local dev failures when the WordPress origin responds slower than
    // Next's image optimizer timeout. Production keeps full optimization.
    unoptimized: process.env.NODE_ENV === "development",
    qualities: [75, 85],
    remotePatterns: (process.env.WOOCOMMERCE_IMAGE_HOSTS || "").split(",").map((host) => host.trim()).filter(Boolean).map((hostname) => ({ protocol: "https" as const, hostname, pathname: "/**" })),
  },
};

export default nextConfig;
