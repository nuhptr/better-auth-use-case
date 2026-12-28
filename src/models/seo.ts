/**
 * Site-wide SEO configuration defaults for the Better Auth Use Case application.
 */
export const SITE_SEO_CONFIG = {
   siteName: "Better Auth Use Case",
   defaultTitle: "Better Auth Use Case — Reference TanStack Start Auth Architecture",
   defaultDescription:
      "Production-grade TanStack Start authentication reference app built with Better Auth, MVVM, SOLID principles, Prisma v7, granular PBAC, and varlock.",
   locale: "en_US",
   themeColorLight: "#ffffff",
   themeColorDark: "#0a0a0a",
   socialImagePath: "/og-image.png",
   socialImageMimeType: "image/png",
   socialImageWidth: "1200",
   socialImageHeight: "630",
   socialImageAlt: "Better Auth Use Case — TanStack Start Authentication Architecture",
   fallbackOrigin: "http://localhost:3000",
} as const

export const INDEXABLE_ROBOTS_DIRECTIVE =
   "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"

export const NON_INDEXABLE_ROBOTS_DIRECTIVE = "noindex, nofollow, noarchive"

/**
 * Input options describing page-level SEO metadata for a route's `head()` hook.
 */
export interface PageSeoOptions {
   readonly title: string
   readonly description: string
   readonly pathname?: string
   readonly indexable?: boolean
   readonly appendSiteName?: boolean
   readonly baseUrl?: string
}

/**
 * Normalizes a candidate site origin URL for canonical links, Open Graph URLs,
 * and sitemap entries, enforcing `http:` or `https:` protocols without trailing slashes.
 */
export function resolveCanonicalBaseUrl(rawOrigin?: string | null): string {
   if (!rawOrigin || rawOrigin.trim().length === 0) {
      return SITE_SEO_CONFIG.fallbackOrigin
   }

   try {
      const parsedOrigin = new URL(rawOrigin.trim())
      if (parsedOrigin.protocol !== "http:" && parsedOrigin.protocol !== "https:") {
         return SITE_SEO_CONFIG.fallbackOrigin
      }
      return parsedOrigin.origin
   } catch {
      return SITE_SEO_CONFIG.fallbackOrigin
   }
}

/**
 * Builds a clean, query-free absolute canonical URL from a route pathname and base origin.
 */
export function buildCanonicalUrl(pathname: string, rawBaseUrl?: string | null): string {
   const normalizedBaseUrl = resolveCanonicalBaseUrl(rawBaseUrl)
   const strippedPath = pathname.split(/[?#]/)[0] ?? "/"
   const normalizedPath = strippedPath.startsWith("/") ? strippedPath : `/${strippedPath}`
   const cleanPath = normalizedPath.length > 1 ? normalizedPath.replace(/\/+$/, "") : "/"
   return `${normalizedBaseUrl}${cleanPath}`
}

/**
 * Builds TanStack Router `head()` metadata (title, description, robots directive,
 * Open Graph, Twitter Card, and canonical link) consistently across routes.
 */
export function buildPageHeadMetadata(options: PageSeoOptions) {
   const shouldAppendSiteName = options.appendSiteName ?? true
   const fullTitle = shouldAppendSiteName
      ? `${options.title} | ${SITE_SEO_CONFIG.siteName}`
      : options.title
   const isIndexable = options.indexable ?? false
   const robotsDirective = isIndexable ? INDEXABLE_ROBOTS_DIRECTIVE : NON_INDEXABLE_ROBOTS_DIRECTIVE
   const canonicalUrl =
      options.pathname !== undefined
         ? buildCanonicalUrl(options.pathname, options.baseUrl)
         : undefined
   const socialImageUrl = buildCanonicalUrl(SITE_SEO_CONFIG.socialImagePath, options.baseUrl)

   const meta: Array<
      | { readonly title: string }
      | { readonly name: string; readonly content: string }
      | { readonly property: string; readonly content: string }
   > = [
      { title: fullTitle },
      { name: "description", content: options.description },
      { name: "robots", content: robotsDirective },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE_SEO_CONFIG.siteName },
      { property: "og:locale", content: SITE_SEO_CONFIG.locale },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: options.description },
      { property: "og:image", content: socialImageUrl },
      { property: "og:image:type", content: SITE_SEO_CONFIG.socialImageMimeType },
      { property: "og:image:width", content: SITE_SEO_CONFIG.socialImageWidth },
      { property: "og:image:height", content: SITE_SEO_CONFIG.socialImageHeight },
      { property: "og:image:alt", content: SITE_SEO_CONFIG.socialImageAlt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: fullTitle },
      { name: "twitter:description", content: options.description },
      { name: "twitter:image", content: socialImageUrl },
      { name: "twitter:image:alt", content: SITE_SEO_CONFIG.socialImageAlt },
   ]

   if (canonicalUrl) {
      meta.push({ property: "og:url", content: canonicalUrl })
   }

   const links = isIndexable && canonicalUrl ? [{ rel: "canonical", href: canonicalUrl }] : []

   return { meta, links }
}
