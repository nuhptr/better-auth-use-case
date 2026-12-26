import { createFileRoute, redirect } from "@tanstack/react-router"
import { sanitizeCallbackUrl } from "@models/routes"

/**
 * Validated search parameters accepted by `/auth/sign-in`.
 */
interface SignInRouteSearch {
   readonly callbackUrl?: string
}

/**
 * Redirects direct or guard-triggered `/auth/sign-in` visits to the workspace
 * shell with the Sign-in modal opened in place while preserving a sanitized
 * `callbackUrl`.
 */
export const Route = createFileRoute("/auth/sign-in")({
   validateSearch: (rawSearch: Record<string, unknown>): SignInRouteSearch => {
      const rawCallback =
         typeof rawSearch.callbackUrl === "string" ? rawSearch.callbackUrl : undefined
      return {
         callbackUrl: rawCallback ? sanitizeCallbackUrl(rawCallback) : undefined,
      }
   },
   beforeLoad: ({ search }) => {
      throw redirect({
         to: "/",
         search: search.callbackUrl
            ? { auth: "sign-in", callbackUrl: search.callbackUrl }
            : { auth: "sign-in" },
      })
   },
})
