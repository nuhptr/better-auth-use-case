import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router"
import type { ReactNode } from "react"
import { SITE_SEO_CONFIG } from "@models/seo"
import appStylesUrl from "@styles/globals.css?url"
import { getRootSessionLoader } from "@viewmodels/loaders/root-session"
import { NotFoundSection } from "@views/sections/not-found-section"

/**
 * TanStack Start root route configuring document metadata, favicon, manifest,
 * Google Fonts, Tailwind CSS v4 tokens, and optional root session hydration.
 */
export const Route = createRootRoute({
   staleTime: 60_000,
   loader: () => getRootSessionLoader(),
   head: () => ({
      meta: [
         { charSet: "utf-8" },
         { name: "viewport", content: "width=device-width, initial-scale=1" },
         { title: SITE_SEO_CONFIG.defaultTitle },
         { name: "description", content: SITE_SEO_CONFIG.defaultDescription },
         { name: "application-name", content: SITE_SEO_CONFIG.siteName },
         { name: "color-scheme", content: "light dark" },
         {
            name: "theme-color",
            content: SITE_SEO_CONFIG.themeColorLight,
            media: "(prefers-color-scheme: light)",
         },
         {
            name: "theme-color",
            content: SITE_SEO_CONFIG.themeColorDark,
            media: "(prefers-color-scheme: dark)",
         },
         { name: "format-detection", content: "telephone=no" },
      ],
      links: [
         { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
         { rel: "manifest", href: "/site.webmanifest" },
         { rel: "stylesheet", href: appStylesUrl },
         { rel: "preconnect", href: "https://fonts.googleapis.com" },
         {
            rel: "preconnect",
            href: "https://fonts.gstatic.com",
            crossOrigin: "anonymous",
         },
         {
            rel: "stylesheet",
            href: "https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&family=Geist:wght@400;500;600;700&display=swap",
         },
      ],
   }),
   component: RootRouteComponent,
   notFoundComponent: NotFoundSection,
})

/**
 * Props accepted by the RootDocument HTML shell.
 */
interface RootDocumentProperties {
   readonly children: ReactNode
}

/**
 * Renders the root HTML document frame with head metadata and hydration scripts.
 */
function RootDocument({ children }: RootDocumentProperties) {
   return (
      <html lang="en" suppressHydrationWarning>
         <head>
            <HeadContent />
         </head>
         <body
            className="bg-canvas font-sans text-ink-primary antialiased"
            suppressHydrationWarning
         >
            {children}
            <Scripts />
         </body>
      </html>
   )
}

/**
 * Root route component wrapping the active TanStack Router outlet inside the
 * HTML document shell.
 */
function RootRouteComponent() {
   return (
      <RootDocument>
         <Outlet />
      </RootDocument>
   )
}
