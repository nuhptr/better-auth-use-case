import { describe, expect, it } from "bun:test"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"
import { mapOAuthErrorMessage } from "@viewmodels/mappers/oauth-error.mapper"

describe("mapAuthErrorMessage", () => {
   it("maps EMAIL_NOT_VERIFIED and sets requiresVerification to true", () => {
      const mappedFromCode = mapAuthErrorMessage({ code: "EMAIL_NOT_VERIFIED" })
      const mappedFromBody = mapAuthErrorMessage({ body: { code: "EMAIL_NOT_VERIFIED" } })
      const mappedFromMessage = mapAuthErrorMessage(new Error("Email is not verified"))

      expect(mappedFromCode.requiresVerification).toBe(true)
      expect(mappedFromCode.message).toContain("verify your email address")
      expect(mappedFromBody).toEqual(mappedFromCode)
      expect(mappedFromMessage).toEqual(mappedFromCode)
   })

   it("maps INVALID_EMAIL_OR_PASSWORD and FAILED_TO_UNLINK_LAST_ACCOUNT to user-safe copy", () => {
      const invalidCredentialsError = mapAuthErrorMessage({ code: "INVALID_EMAIL_OR_PASSWORD" })
      const lastAccountError = mapAuthErrorMessage({ code: "FAILED_TO_UNLINK_LAST_ACCOUNT" })

      expect(invalidCredentialsError.requiresVerification).toBe(false)
      expect(invalidCredentialsError.message).toContain("Invalid email address or password")

      expect(lastAccountError.requiresVerification).toBe(false)
      expect(lastAccountError.message).toContain("cannot unlink your only sign-in method")
   })

   it("falls back safely for unknown error values and never leaks arbitrary internal error messages", () => {
      const unknownNullError = mapAuthErrorMessage(null)
      const unknownEmptyObjectError = mapAuthErrorMessage({})
      const internalPrismaError = mapAuthErrorMessage(
         new Error("PrismaClientKnownRequestError: Unique constraint failed on table user")
      )

      expect(unknownNullError.requiresVerification).toBe(false)
      expect(unknownNullError.message).toContain("Something went wrong")
      expect(unknownEmptyObjectError).toEqual(unknownNullError)

      expect(internalPrismaError.requiresVerification).toBe(false)
      expect(internalPrismaError.message).toContain("Something went wrong")
      expect(internalPrismaError.message).not.toContain("Prisma")
   })
})

describe("mapOAuthErrorMessage", () => {
   it("maps OAuthAccountNotLinked, access_denied, and state_mismatch to actionable presentations", () => {
      const notLinkedPresentation = mapOAuthErrorMessage("OAuthAccountNotLinked")
      const accessDeniedPresentation = mapOAuthErrorMessage("access_denied")
      const stateMismatchPresentation = mapOAuthErrorMessage("state_mismatch")

      expect(notLinkedPresentation.title).toBe("Account not linked")
      expect(notLinkedPresentation.recoveryHint).toContain("Security Settings")

      expect(accessDeniedPresentation.title).toBe("Authorization cancelled")
      expect(accessDeniedPresentation.description).toContain("cancelled the sign-in request")

      expect(stateMismatchPresentation.title).toBe("Sign-in session expired")
      expect(stateMismatchPresentation.recoveryHint).toContain("cookies are enabled")
   })

   it("returns the default OAuth error presentation for unknown, blank, or missing codes", () => {
      const unknownPresentation = mapOAuthErrorMessage("unrecognized_provider_error")
      const blankPresentation = mapOAuthErrorMessage("   ")
      const missingPresentation = mapOAuthErrorMessage(undefined)

      expect(unknownPresentation.title).toBe("Sign-in could not be completed")
      expect(blankPresentation).toEqual(unknownPresentation)
      expect(missingPresentation).toEqual(unknownPresentation)
   })
})
