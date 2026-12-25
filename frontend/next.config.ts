import type { NextConfig } from "next";

const api = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const isDev = process.env.NODE_ENV === "development";

// Pages may only load and send data to this site and our own API, so injected code has nowhere to send it.
const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js starts pages with inline scripts. Meta's script opens the window that connects a WhatsApp number.
  `script-src 'self' 'unsafe-inline' https://connect.facebook.net${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${api}`,
  "font-src 'self' data:",
  `connect-src 'self' ${api} https://www.facebook.com https://graph.facebook.com${isDev ? " ws:" : ""}`,
  "frame-src 'self' https://www.facebook.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Security headers — also configured at the edge in proxy.ts
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)", // place of a login, only after a click,
          },
        ],
      },
    ];
  },

  // Short addresses, and addresses that changed when the website was rebuilt
  async redirects() {
    return [
      ["/products/whatsapp", "/products/whatsapp-automation"],
      ["/products/email", "/products/email-marketing"],
      ...["blog", "documentation", "tutorials", "help-center", "academy", "api-docs", "roadmap", "release-notes", "community"].map((page) => [`/${page}`, `/resources/${page}`]),
    ].map(([source, destination]) => ({ source, destination, permanent: true }));
  },

  // Image optimization: add trusted remote domains here as needed
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
