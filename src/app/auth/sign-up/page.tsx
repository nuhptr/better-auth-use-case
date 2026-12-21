import { redirect } from "next/navigation"

/**
 * Redirects direct /auth/sign-up visits to the workspace shell with the
 * Sign-up modal opened in place.
 */
export default function SignUpPage() {
   redirect("/?auth=sign-up")
}
