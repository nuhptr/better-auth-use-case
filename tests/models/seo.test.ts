import { describe, expect, test } from "bun:test"
import {
   buildCanonicalUrl,
   buildPageHeadMetadata,
   INDEXABLE_ROBOTS_DIRECTIVE,
   NON_INDEXABLE_ROBOTS_DIRECTIVE,
   resolveCanonicalBaseUrl,
   SITE_SEO_CONFIG,
} from "@models/seo"
import { buildSitemapXml, buildWebApplicationJsonLd } from "@models/seo-structured-data"

describe("resolveCanonicalBaseUrl", () => {
   test("normalizes valid http and https origins without trailing slashes or paths", () => {
      expect(resolveCanonicalBaseUrl("https://auth.example.com/some/path?x=1")).toBe(
         "https://auth.example.com"
      )
      expect(resolveCanonicalBaseUrl("http://localhost:3000/")).toBe("http://localhost:3000")
   })

   test("falls back to default origin for blank, malformed, or non-http protocols", () => {
      expect(resolveCanonicalBaseUrl("")).toBe(SITE_SEO_CONFIG.fallbackOrigin)
      expect(resolveCanonicalBaseUrl("not-a-url")).toBe(SITE_SEO_CONFIG.fallbackOrigin)
      expect(resolveCanonicalBaseUrl("javascript:alert(1)")).toBe(SITE_SEO_CONFIG.fallbackOrigin)
   })
})

describe("buildCanonicalUrl", () => {
   test("strips query strings, fragments, and trailing slashes on nested paths", () => {
      expect(buildCanonicalUrl("/?auth=sign-in", "https://auth.example.com")).toBe(
         "https://auth.example.com/"
      )
      expect(buildCanonicalUrl("/docs/guide/?ref=home#top", "https://auth.example.com")).toBe(
         "https://auth.example.com/docs/guide"
      )
   })
})

describe("buildPageHeadMetadata", () => {
   test("emits indexable robots directive, canonical link, Open Graph, and Twitter Card tags", () => {
      const headMetadata = buildPageHeadMetadata({
         title: SITE_SEO_CONFIG.defaultTitle,
         description: SITE_SEO_CONFIG.defaultDescription,
         pathname: "/",
         indexable: true,
         appendSiteName: false,
         baseUrl: "https://auth.example.com",
      })

      expect(headMetadata.links).toEqual([{ rel: "canonical", href: "https://auth.example.com/" }])
      expect(headMetadata.meta).toContainEqual({
         name: "robots",
         content: INDEXABLE_ROBOTS_DIRECTIVE,
      })
      expect(headMetadata.meta).toContainEqual({
         property: "og:url",
         content: "https://auth.example.com/",
      })
      expect(headMetadata.meta).toContainEqual({
         property: "og:image",
         content: "https://auth.example.com/og-image.png",
      })
      expect(headMetadata.meta).toContainEqual({
         property: "og:image:type",
         content: "image/png",
      })
      expect(headMetadata.meta).toContainEqual({
         name: "twitter:card",
         content: "summary_large_image",
      })
   })

   test("emits noindex directive and omits canonical link on private or auth routes", () => {
      const headMetadata = buildPageHeadMetadata({
         title: "Dashboard",
         description: "Protected member workspace.",
         pathname: "/dashboard",
         indexable: false,
         baseUrl: "https://auth.example.com",
      })

      expect(headMetadata.links).toEqual([])
      expect(headMetadata.meta).toContainEqual({ title: "Dashboard | Better Auth Use Case" })
      expect(headMetadata.meta).toContainEqual({
         name: "robots",
         content: NON_INDEXABLE_ROBOTS_DIRECTIVE,
      })
   })
})

describe("buildWebApplicationJsonLd and buildSitemapXml", () => {
   test("serializes valid WebApplication JSON-LD and escapes angle brackets", () => {
      const jsonLdString = buildWebApplicationJsonLd("https://auth.example.com")
      const parsedDocument = JSON.parse(jsonLdString) as Record<string, unknown>

      expect(parsedDocument["@context"]).toBe("https://schema.org")
      expect(parsedDocument["@type"]).toBe("WebApplication")
      expect(parsedDocument.url).toBe("https://auth.example.com/")
      expect(jsonLdString.includes("<")).toBe(false)
   })

   test("generates a well-formed XML sitemap containing public canonical URLs", () => {
      const sitemapXml = buildSitemapXml("https://auth.example.com")

      expect(sitemapXml).toContain('<?xml version="1.0" encoding="UTF-8"?>')
      expect(sitemapXml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
      expect(sitemapXml).toContain("<loc>https://auth.example.com/</loc>")
      expect(sitemapXml).toContain("<priority>1.0</priority>")
   })
})
