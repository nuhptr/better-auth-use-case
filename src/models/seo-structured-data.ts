import { buildCanonicalUrl, resolveCanonicalBaseUrl, SITE_SEO_CONFIG } from "@models/seo"

/**
 * Single public URL entry rendered inside `/sitemap.xml`.
 */
export interface SitemapEntry {
   readonly pathname: string
   readonly changeFrequency:
      "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never"
   readonly priority: string
   readonly lastModified?: string
}

/**
 * Public indexable routes exposed to search engine crawlers via `/sitemap.xml`.
 */
export const PUBLIC_SITEMAP_ENTRIES: readonly SitemapEntry[] = [
   {
      pathname: "/",
      changeFrequency: "weekly",
      priority: "1.0",
   },
]

/**
 * Escapes XML special characters so sitemap URLs and timestamps remain strictly
 * well-formed XML regardless of input content.
 */
function escapeXmlValue(rawValue: string): string {
   return rawValue
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&apos;")
}

/**
 * Serializes a JSON-LD Schema.org `WebApplication` document for the public
 * overview page, escaping `<` to `\u003c` to prevent script-tag breakout XSS.
 */
export function buildWebApplicationJsonLd(rawBaseUrl?: string | null): string {
   const canonicalOrigin = resolveCanonicalBaseUrl(rawBaseUrl)

   const structuredData = {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITE_SEO_CONFIG.siteName,
      description: SITE_SEO_CONFIG.defaultDescription,
      url: `${canonicalOrigin}/`,
      applicationCategory: "SecurityApplication",
      operatingSystem: "Web",
      inLanguage: "en",
      featureList: [
         "Email & password authentication with verification",
         "OAuth social sign-in (GitHub and Google)",
         "Two-factor authentication (TOTP & backup codes)",
         "WebAuthn passkeys and passwordless magic links",
         "Granular Permission-Based Access Control (PBAC)",
         "Multi-tenant organizations and active session management",
      ],
   }

   return JSON.stringify(structuredData).replaceAll("<", "\\u003c")
}

/**
 * Generates a standards-compliant XML Sitemap (`sitemaps.org/schemas/sitemap/0.9`)
 * for all public indexable routes.
 */
export function buildSitemapXml(
   rawBaseUrl?: string | null,
   entries: readonly SitemapEntry[] = PUBLIC_SITEMAP_ENTRIES
): string {
   const urlElements = entries.map((entry) => {
      const locationUrl = escapeXmlValue(buildCanonicalUrl(entry.pathname, rawBaseUrl))
      const lastModifiedLine = entry.lastModified
         ? `\n      <lastmod>${escapeXmlValue(entry.lastModified)}</lastmod>`
         : ""

      return [
         "   <url>",
         `      <loc>${locationUrl}</loc>${lastModifiedLine}`,
         `      <changefreq>${entry.changeFrequency}</changefreq>`,
         `      <priority>${entry.priority}</priority>`,
         "   </url>",
      ].join("\n")
   })

   return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urlElements,
      "</urlset>",
      "",
   ].join("\n")
}
