import type { MetadataRoute } from "next"

const PROTECTED_DISALLOW_PATHS: string[] = [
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
 * Generates the application's `/robots.txt` directives instructing standard
 * search indexers and automated AI crawlers to stay out of authentication
 * endpoints, API routes, and private user or administrative workspaces.
 */
export default function robots(): MetadataRoute.Robots {
   return {
      rules: [
         {
            userAgent: "*",
            disallow: PROTECTED_DISALLOW_PATHS,
         },
         ...BLOCKED_AI_CRAWLER_AGENTS.map((crawlerAgent) => ({
            userAgent: crawlerAgent,
            disallow: PROTECTED_DISALLOW_PATHS,
         })),
      ],
   }
}
