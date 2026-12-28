const CSP_NONCE_BYTE_LENGTH = 16
const isDevelopmentMode = process.env.NODE_ENV !== "production"

/**
 * Static OWASP HTTP security headers applied to every server response.
 */
export const STATIC_OWASP_SECURITY_HEADERS: ReadonlyArray<readonly [string, string]> = [
   ["X-Frame-Options", "DENY"],
   ["X-Content-Type-Options", "nosniff"],
   ["Referrer-Policy", "strict-origin-when-cross-origin"],
   ["Permissions-Policy", "camera=(), microphone=(), geolocation=(), browsing-topics=()"],
   ["Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload"],
]

/**
 * Generates a cryptographically secure 128-bit base64 nonce unique to each
 * incoming HTTP request for strict Content-Security-Policy script execution.
 */
export function generateCspNonce(): string {
   const randomBytes = crypto.getRandomValues(new Uint8Array(CSP_NONCE_BYTE_LENGTH))
   let binaryString = ""

   for (const byteValue of randomBytes) {
      binaryString += String.fromCharCode(byteValue)
   }

   return btoa(binaryString)
}

/**
 * Builds the Content-Security-Policy header using a per-request cryptographic
 * nonce in production (`'strict-dynamic'`) while allowing Vite HMR in dev.
 */
export function buildContentSecurityPolicyHeader(cspNonce: string): string {
   const directives: readonly string[] = [
      "default-src 'self'",
      isDevelopmentMode
         ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
         : `script-src 'self' 'nonce-${cspNonce}' 'strict-dynamic'`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https:",
      isDevelopmentMode ? "connect-src 'self' ws: wss:" : "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self' https://github.com https://accounts.google.com",
   ]

   return directives.join("; ")
}
