/**
 * The Express API runs on its own origin (see `wedplan-server`).
 * Every browser request to `/api/*` and `/api/auth/*` is proxied there, so the
 * app is same-origin, cookies stay HTTP-only on this domain, and the API base
 * URL never leaks into client components.
 */ 
const API_ORIGIN = (
  process.env.API_ORIGIN ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000"
).replace(/\/+$/, "")

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination: `${API_ORIGIN}/api/auth/:path*`,
      },
      {
        source: "/api/:path*",
        destination: `${API_ORIGIN}/api/:path*`,
      },
    ]
  },
}

export default nextConfig
