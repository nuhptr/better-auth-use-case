import type { NextConfig } from "next"
import { varlockNextConfigPlugin } from "@varlock/nextjs-integration/plugin"

const isDevelopmentMode = process.env.NODE_ENV !== "production"

const CONTENT_SECURITY_POLICY_DIRECTIVES: readonly string[] = [
   "default-src 'self'",
   isDevelopmentMode
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
      : "script-src 'self' 'unsafe-inline'",
   "style-src 'self' 'unsafe-inline'",
   "font-src 'self' https://fonts.gstatic.com",
   "img-src 'self' data: https:",
   isDevelopmentMode ? "connect-src 'self' ws: wss:" : "connect-src 'self'",
   "frame-ancestors 'none'",
   "base-uri 'self'",
   "form-action 'self' https://github.com https://accounts.google.com",
]

const OWASP_SECURITY_HEADERS = [
   {
      key: "X-Frame-Options",
      value: "DENY",
   },
   {
      key: "X-Content-Type-Options",
      value: "nosniff",
   },
   {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
   },
   {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
   },
   {
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
   },
   {
      key: "Content-Security-Policy",
      value: CONTENT_SECURITY_POLICY_DIRECTIVES.join("; "),
   },
]

/**
 * Next.js 16 application configuration wrapped with varlock for build-time and
 * runtime environment validation, secret redaction, and OWASP security headers.
 */
const nextConfiguration: NextConfig = {
   poweredByHeader: false,
   turbopack: {
      root: process.cwd(),
   },
   async headers() {
      return [
         {
            source: "/(.*)",
            headers: OWASP_SECURITY_HEADERS,
         },
      ]
   },
}

const withVarlock = varlockNextConfigPlugin()

export default withVarlock(nextConfiguration)
