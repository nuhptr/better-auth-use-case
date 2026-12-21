import type { Metadata } from "next"
import Link from "next/link"
import { AuthCardLayout } from "@views/layouts/auth-card-layout"
import { ForgotPasswordSection } from "@views/sections/forgot-password-section"

/**
 * Metadata for the password recovery request route.
 */
export const metadata: Metadata = {
   title: "Forgot Password | Better Auth Use Case",
   description: "Request a secure password reset link sent to your email address.",
}

/**
 * Thin App Router page rendering ForgotPasswordSection inside AuthCardLayout.
 */
export default function ForgotPasswordPage() {
   return (
      <AuthCardLayout
         title="Forgot password"
         description="Enter the email associated with your account and we will send a password reset link."
         footer={
            <p>
               Remembered your password?{" "}
               <Link
                  href="/auth/sign-in"
                  className="rounded-sm font-medium text-ink-primary underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Back to sign in
               </Link>
            </p>
         }
      >
         <ForgotPasswordSection />
      </AuthCardLayout>
   )
}
