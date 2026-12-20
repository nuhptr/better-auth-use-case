import { describe, expect, it } from "bun:test"
import {
   DEFAULT_SIGN_IN_REDIRECT,
   isAuthRoutePath,
   isProtectedPath,
   sanitizeCallbackUrl,
} from "@models/routes.model"

describe("isProtectedPath", () => {
   it("identifies protected application routes and their nested sub-paths", () => {
      expect(isProtectedPath("/dashboard")).toBe(true)
      expect(isProtectedPath("/settings/sessions")).toBe(true)
      expect(isProtectedPath("/organizations")).toBe(true)
      expect(isProtectedPath("/organizations/acme/members")).toBe(true)
      expect(isProtectedPath("/admin/access-control")).toBe(true)
   })

   it("returns false for public landing, auth routes, and non-boundary prefix collisions", () => {
      expect(isProtectedPath("/")).toBe(false)
      expect(isProtectedPath("/auth/sign-in")).toBe(false)
      expect(isProtectedPath("/auth/verify-email")).toBe(false)
      expect(isProtectedPath("/dashboard-preview")).toBe(false)
   })
})

describe("isAuthRoutePath", () => {
   it("identifies authentication entry routes", () => {
      expect(isAuthRoutePath("/auth/sign-in")).toBe(true)
      expect(isAuthRoutePath("/auth/sign-up")).toBe(true)
      expect(isAuthRoutePath("/auth/sign-in/callback")).toBe(true)
   })

   it("returns false for protected and non-entry public routes", () => {
      expect(isAuthRoutePath("/dashboard")).toBe(false)
      expect(isAuthRoutePath("/")).toBe(false)
      expect(isAuthRoutePath("/auth/forgot-password")).toBe(false)
      expect(isAuthRoutePath("/auth/reset-password")).toBe(false)
   })
})

describe("sanitizeCallbackUrl", () => {
   it("preserves safe relative application paths with query parameters and hashes", () => {
      expect(sanitizeCallbackUrl("/settings/sessions?tab=active")).toBe(
         "/settings/sessions?tab=active"
      )
      expect(sanitizeCallbackUrl("/organizations#invitations")).toBe("/organizations#invitations")
      expect(sanitizeCallbackUrl("  /dashboard  ")).toBe("/dashboard")
   })

   it("blocks open redirect attempts using absolute URLs, protocol-relative URLs, or backslashes", () => {
      expect(sanitizeCallbackUrl("https://evil.com")).toBe(DEFAULT_SIGN_IN_REDIRECT)
      expect(sanitizeCallbackUrl("https://evil.com/dashboard")).toBe(DEFAULT_SIGN_IN_REDIRECT)
      expect(sanitizeCallbackUrl("//evil.com")).toBe(DEFAULT_SIGN_IN_REDIRECT)
      expect(sanitizeCallbackUrl("/\\evil.com")).toBe(DEFAULT_SIGN_IN_REDIRECT)
      expect(sanitizeCallbackUrl("javascript:alert(1)")).toBe(DEFAULT_SIGN_IN_REDIRECT)
   })

   it("falls back to the default dashboard redirect for empty inputs and auth entry loops", () => {
      expect(sanitizeCallbackUrl(undefined)).toBe(DEFAULT_SIGN_IN_REDIRECT)
      expect(sanitizeCallbackUrl(null)).toBe(DEFAULT_SIGN_IN_REDIRECT)
      expect(sanitizeCallbackUrl("   ")).toBe(DEFAULT_SIGN_IN_REDIRECT)
      expect(sanitizeCallbackUrl("/auth/sign-in")).toBe(DEFAULT_SIGN_IN_REDIRECT)
      expect(sanitizeCallbackUrl("/auth/sign-up?next=/dashboard")).toBe(DEFAULT_SIGN_IN_REDIRECT)
   })
})
