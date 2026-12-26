import { createFileRoute } from "@tanstack/react-router"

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
 * Builds the plain-text `/robots.txt` body disallowing standard indexers and
 * known AI crawlers from authentication endpoints and private workspaces.
 */
function buildRobotsText(): string {
   const userAgents = ["*", ...BLOCKED_AI_CRAWLER_AGENTS]
   const sections = userAgents.map((agentName) => {
      const disallowLines = PROTECTED_DISALLOW_PATHS.map(
         (protectedPath) => `Disallow: ${protectedPath}`
      )
      return [`User-agent: ${agentName}`, ...disallowLines].join("\n")
   })

   return `${sections.join("\n\n")}\n`
}

/**
 * Server route serving `/robots.txt` with disallow rules for protected routes
 * and automated AI crawlers.
 */
export const Route = createFileRoute("/robots.txt")({
   server: {
      handlers: {
         GET: () =>
            new Response(buildRobotsText(), {
               status: 200,
               headers: {
                  "Content-Type": "text/plain; charset=utf-8",
                  "Cache-Control": "public, max-age=3600",
               },
            }),
      },
   },
})
