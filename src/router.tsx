import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createRouter } from "@tanstack/react-router"
import type { ReactNode } from "react"
import { routeTree } from "./routeTree.gen"

const ROUTE_STALE_TIME_MILLISECONDS = 30_000
const ROUTE_PRELOAD_STALE_TIME_MILLISECONDS = 60_000
const ROUTE_PRELOAD_INTENT_DELAY_MILLISECONDS = 50
const QUERY_STALE_TIME_MILLISECONDS = 30_000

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
 * TanStack Query provider with stale-time caching and fast intent preloading
 * so sidebar menu transitions render instantaneously without redundant DB calls.
 */
export function getRouter() {
   const queryClient = createAppQueryClient()

   return createRouter({
      routeTree,
      scrollRestoration: true,
      defaultPreload: "intent",
      defaultPreloadDelay: ROUTE_PRELOAD_INTENT_DELAY_MILLISECONDS,
      defaultStaleTime: ROUTE_STALE_TIME_MILLISECONDS,
      defaultPreloadStaleTime: ROUTE_PRELOAD_STALE_TIME_MILLISECONDS,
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
