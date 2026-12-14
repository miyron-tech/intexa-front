import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// No external origins: fonts, images, videos and API calls are all served from this site.
// Checkout leaves the site by a redirect to the payment page, which form-action must allow.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "media-src 'self' blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https:",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  // Standalone-сборка для Docker: тащит только нужные зависимости
  output: "standalone",
  // No "X-Powered-By: Next.js" header
  poweredByHeader: false,
  images: { qualities: [75, 90] },
  // Явный корень: иначе Next находит посторонний package-lock.json выше по дереву
  turbopack: { root: import.meta.dirname },
  experimental: {
    // Фото товара уходят в Server Action как data URL — лимит по умолчанию 1 МБ мал
    serverActions: { bodySizeLimit: "30mb" },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
