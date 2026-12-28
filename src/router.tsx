import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createRouter } from "@tanstack/react-router"
import { createIsomorphicFn, getGlobalStartContext } from "@tanstack/react-start"
import type { ReactNode } from "react"
import { routeTree } from "./routeTree.gen"

const ROUTE_STALE_TIME_MILLISECONDS = 30_000
const ROUTE_PRELOAD_STALE_TIME_MILLISECONDS = 60_000
const ROUTE_PRELOAD_INTENT_DELAY_MILLISECONDS = 50
const QUERY_STALE_TIME_MILLISECONDS = 30_000

/**
 * Resolves the per-request cryptographic CSP nonce populated by
 * `globalSecurityMiddleware` during SSR, returning `undefined` on the client
 * or when `getRouter()` is invoked outside a Start request context (such as
 * TanStack Start's `handleRedirectResponse` redirect resolver).
 */
const resolveRequestCspNonce = createIsomorphicFn()
   .server(() => {
      try {
         const startContext = getGlobalStartContext() as { readonly cspNonce?: string } | undefined
         return startContext?.cspNonce
      } catch {
         return undefined
      }
   })
   .client(() => undefined)

/**
 * Creates a request-isolated TanStack Query client configured with sensible
 * stale-time and retry defaults for SSR and browser hydration.
 */
function createAppQueryClient(): QueryClient {
   return new QueryClient({
      defaultOptions: {
         queries: {
            staleTime: QUERY_STALE_TIME_MILLISECONDS,
            retry: 1,
         },
      },
   })
}

/**
 * Factory creating the TanStack Router instance wrapped in a request-scoped
 * TanStack Query provider with per-request CSP nonce stamping, stale-time
 * caching, and fast intent preloading.
 */
export function getRouter() {
   const queryClient = createAppQueryClient()
   const cspNonce = resolveRequestCspNonce()

   return createRouter({
      routeTree,
      scrollRestoration: true,
      defaultPreload: "intent",
      defaultPreloadDelay: ROUTE_PRELOAD_INTENT_DELAY_MILLISECONDS,
      defaultStaleTime: ROUTE_STALE_TIME_MILLISECONDS,
      defaultPreloadStaleTime: ROUTE_PRELOAD_STALE_TIME_MILLISECONDS,
      ssr: cspNonce ? { nonce: cspNonce } : undefined,
      Wrap({ children }: { readonly children: ReactNode }) {
         return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      },
   })
}

declare module "@tanstack/react-router" {
   interface Register {
      router: ReturnType<typeof getRouter>
   }
}
