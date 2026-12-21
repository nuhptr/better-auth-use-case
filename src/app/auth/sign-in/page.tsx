import { redirect } from "next/navigation"
import { sanitizeCallbackUrl } from "@models/routes.model"

/**
 * Props accepted by the SignInPage route.
 */
export interface SignInPageProperties {
   readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * Redirects direct or guard-triggered /auth/sign-in visits to the workspace
 * shell with the Sign-in modal opened in place.
 */
export default async function SignInPage({ searchParams }: SignInPageProperties) {
   const resolvedSearchParameters = await searchParams
   const rawCallbackValue = resolvedSearchParameters.callbackUrl
   const rawCallbackUrl = Array.isArray(rawCallbackValue) ? rawCallbackValue[0] : rawCallbackValue
   const queryParameters = new URLSearchParams({ auth: "sign-in" })

   if (rawCallbackUrl) {
      queryParameters.set("callbackUrl", sanitizeCallbackUrl(rawCallbackUrl))
   }

   redirect(`/?${queryParameters.toString()}`)
}
