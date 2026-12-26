const HTML_ESCAPE_LOOKUP: Readonly<Record<string, string>> = {
   "&": "&amp;",
   "<": "&lt;",
   ">": "&gt;",
   '"': "&quot;",
   "'": "&#39;",
}

const ALLOWED_EMAIL_LINK_PROTOCOLS: ReadonlySet<string> = new Set(["http:", "https:"])

/**
 * Known automated AI training and scraping crawler User-Agent tokens blocked
 * from authentication endpoints and protected application workspaces.
 */
export const AUTOMATED_AI_BOT_USER_AGENT_PATTERNS: readonly string[] = [
   "GPTBot",
   "ChatGPT-User",
   "CCBot",
   "ClaudeBot",
   "anthropic-ai",
   "Bytespider",
   "PerplexityBot",
   "Google-Extended",
   "OAI-SearchBot",
]

const NORMALIZED_AI_BOT_PATTERNS: readonly string[] = AUTOMATED_AI_BOT_USER_AGENT_PATTERNS.map(
   (crawlerPattern) => crawlerPattern.toLowerCase()
)

/**
 * Pure domain sanitizer that escapes HTML special characters (`&`, `<`, `>`,
 * `"`, `'`) to prevent HTML and XSS injection in outbound email templates and
 * rendered text fragments.
 */
export function escapeHtml(rawValue: string): string {
   return rawValue.replace(/[&<>"']/g, (matchedCharacter) => {
      return HTML_ESCAPE_LOOKUP[matchedCharacter] ?? matchedCharacter
   })
}

/**
 * Pure URL sanitizer ensuring only absolute `http:` or `https:` URLs are
 * emitted inside outbound transactional email links. Returns `"#"` when the
 * supplied URL is malformed or uses a disallowed protocol such as `javascript:`
 * or `data:`.
 */
export function sanitizeEmailLinkUrl(rawUrl: string): string {
   const trimmedUrl = rawUrl.trim()

   if (trimmedUrl.length === 0) {
      return "#"
   }

   try {
      const parsedUrl = new URL(trimmedUrl)

      if (!ALLOWED_EMAIL_LINK_PROTOCOLS.has(parsedUrl.protocol)) {
         return "#"
      }

      return parsedUrl.toString()
   } catch {
      return "#"
   }
}

/**
 * Pure classifier that inspects an HTTP `User-Agent` header and returns `true`
 * when it matches a known automated AI crawler or scraper token.
 */
export function isBlockedAutomatedCrawler(userAgent: string | null | undefined): boolean {
   const trimmedUserAgent = userAgent?.trim() ?? ""

   if (trimmedUserAgent.length === 0) {
      return false
   }

   const normalizedUserAgent = trimmedUserAgent.toLowerCase()

   return NORMALIZED_AI_BOT_PATTERNS.some((crawlerPattern) =>
      normalizedUserAgent.includes(crawlerPattern)
   )
}
