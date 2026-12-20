import type { Metadata } from "next"
import Link from "next/link"
import { AuthCardLayout } from "@views/layouts/auth-card-layout"
import { SignUpSection } from "@views/sections/sign-up-section"

/**
 * Metadata for the email and password sign-up route.
 */
export const metadata: Metadata = {
   title: "Create Account | Better Auth Use Case",
   description: "Register a new Better Auth Use Case account with email verification.",
}

/**
 * Thin App Router page rendering the minimalist AuthCardLayout and SignUpSection.
 */
export default function SignUpPage() {
   return (
      <AuthCardLayout
         title="Create account"
         description="Register with your email address. We will send a verification link to confirm your identity."
         footer={
            <p>
               Already have an account?{" "}
               <Link
                  href="/auth/sign-in"
                  className="rounded-sm font-medium text-ink-primary underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Sign in
               </Link>
            </p>
         }
      >
         <SignUpSection />
      </AuthCardLayout>
   )
}
