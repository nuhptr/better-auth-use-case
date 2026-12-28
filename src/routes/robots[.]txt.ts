import { createFileRoute } from "@tanstack/react-router"
import { ENV } from "varlock/env"
import { buildCanonicalUrl, resolveCanonicalBaseUrl } from "@models/seo"

const PROTECTED_DISALLOW_PATHS: readonly string[] = [
   "/api/",
   "/auth/",
   "/dashboard",
   "/settings",
   "/organizations",
   "/admin/",
]

const BLOCKED_AI_CRAWLER_AGENTS: readonly string[] = [
   "GPTBot",
   "ChatGPT-User",
   "CCBot",
   "ClaudeBot",
   "anthropic-ai",
   "Bytespider",
   "PerplexityBot",
   "Google-Extended",
]

/**
 * Builds the plain-text `/robots.txt` body allowing public landing page
 * indexing for standard crawlers, disallowing authentication and private
 * workspaces for all agents and AI scrapers, and declaring the XML sitemap.
 */
function buildRobotsText(rawBaseUrl?: string | null): string {
   const userAgents = ["*", ...BLOCKED_AI_CRAWLER_AGENTS]
   const sections = userAgents.map((agentName) => {
      const allowLines = agentName === "*" ? ["Allow: /"] : []
      const disallowLines = PROTECTED_DISALLOW_PATHS.map(
         (protectedPath) => `Disallow: ${protectedPath}`
      )
      return [`User-agent: ${agentName}`, ...allowLines, ...disallowLines].join("\n")
   })

   const sitemapUrl = buildCanonicalUrl("/sitemap.xml", rawBaseUrl)

   return `${sections.join("\n\n")}\n\nSitemap: ${sitemapUrl}\n`
}

/**
 * Server route serving `/robots.txt` with crawl rules, AI crawler disallows,
 * and the canonical `/sitemap.xml` declaration.
 */
export const Route = createFileRoute("/robots.txt")({
   server: {
      handlers: {
         GET: ({ request }) => {
            const canonicalBaseUrl = resolveCanonicalBaseUrl(ENV.APP_URL || request.url)

            return new Response(buildRobotsText(canonicalBaseUrl), {
               status: 200,
               headers: {
                  "Content-Type": "text/plain; charset=utf-8",
                  "Cache-Control": "public, max-age=3600",
               },
            })
         },
      },
   },
})
