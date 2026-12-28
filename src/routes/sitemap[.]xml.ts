import { createFileRoute } from "@tanstack/react-router"
import { ENV } from "varlock/env"
import { resolveCanonicalBaseUrl } from "@models/seo"
import { buildSitemapXml } from "@models/seo-structured-data"

/**
 * Server route serving `/sitemap.xml` with canonical public indexable URLs
 * resolved from the validated `APP_URL` environment configuration.
 */
export const Route = createFileRoute("/sitemap.xml")({
   server: {
      handlers: {
         GET: ({ request }) => {
            const canonicalBaseUrl = resolveCanonicalBaseUrl(ENV.APP_URL || request.url)
            const sitemapXml = buildSitemapXml(canonicalBaseUrl)

            return new Response(sitemapXml, {
               status: 200,
               headers: {
                  "Content-Type": "application/xml; charset=utf-8",
                  "Cache-Control": "public, max-age=3600",
               },
            })
         },
      },
   },
})
