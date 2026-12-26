import { createFileRoute, redirect } from "@tanstack/react-router"

/**
 * Redirects direct `/auth/sign-up` visits to the workspace shell with the
 * Sign-up modal opened in place.
 */
export const Route = createFileRoute("/auth/sign-up")({
   beforeLoad: () => {
      throw redirect({
         to: "/",
         search: { auth: "sign-up" },
      })
   },
})
