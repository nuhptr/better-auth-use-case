import { describe, expect, it } from "bun:test"
import {
   extractFieldErrors,
   forgotPasswordSchema,
   resendVerificationSchema,
   resetPasswordSchema,
   signInSchema,
   signUpSchema,
} from "@models/auth-forms.model"
import {
   createOrganizationSchema,
   inviteMemberSchema,
   magicLinkSignInSchema,
} from "@models/organization.model"
import { changePasswordSchema, updateProfileSchema } from "@models/settings.model"

describe("signUpSchema", () => {
   it("accepts valid registration input and normalizes name and email", () => {
      const validationResult = signUpSchema.safeParse({
         name: "  Ada Lovelace  ",
         email: "ADA@EXAMPLE.COM",
         password: "StrongPassword123",
         confirmPassword: "StrongPassword123",
      })

      expect(validationResult.success).toBe(true)

      if (validationResult.success) {
         expect(validationResult.data.name).toBe("Ada Lovelace")
         expect(validationResult.data.email).toBe("ada@example.com")
      }
   })

   it("rejects short names, invalid emails, short passwords, and mismatched confirmation", () => {
      const validationResult = signUpSchema.safeParse({
         name: "A",
         email: "not-an-email",
         password: "short",
         confirmPassword: "different-password",
      })

      expect(validationResult.success).toBe(false)

      if (!validationResult.success) {
         const fieldErrors = extractFieldErrors(validationResult.error)

         expect(fieldErrors.name).toBe("Name must be at least 2 characters")
         expect(fieldErrors.email).toBe("Enter a valid email address")
         expect(fieldErrors.password).toBe("Password must be at least 8 characters")
         expect(fieldErrors.confirmPassword).toBe("Passwords do not match")
      }
   })
})

describe("signInSchema", () => {
   it("accepts valid credentials with an optional callback URL", () => {
      const validationResult = signInSchema.safeParse({
         email: "Engineer@Example.com",
         password: "secret-password",
         callbackUrl: "/settings/sessions",
      })

      expect(validationResult.success).toBe(true)

      if (validationResult.success) {
         expect(validationResult.data.email).toBe("engineer@example.com")
         expect(validationResult.data.callbackUrl).toBe("/settings/sessions")
      }
   })

   it("rejects empty password and malformed email", () => {
      const validationResult = signInSchema.safeParse({
         email: "invalid-address",
         password: "",
      })

      expect(validationResult.success).toBe(false)

      if (!validationResult.success) {
         const fieldErrors = extractFieldErrors(validationResult.error)

         expect(fieldErrors.email).toBe("Enter a valid email address")
         expect(fieldErrors.password).toBe("Password is required")
      }
   })
})

describe("resendVerificationSchema and forgotPasswordSchema", () => {
   it("normalizes valid email addresses for resend verification and password reset requests", () => {
      const resendResult = resendVerificationSchema.safeParse({
         email: "Verify.User@Example.COM",
      })
      const forgotResult = forgotPasswordSchema.safeParse({
         email: "Reset.User@Example.COM",
      })

      expect(resendResult.success).toBe(true)
      expect(forgotResult.success).toBe(true)

      if (resendResult.success) {
         expect(resendResult.data.email).toBe("verify.user@example.com")
      }

      if (forgotResult.success) {
         expect(forgotResult.data.email).toBe("reset.user@example.com")
      }
   })

   it("rejects invalid email addresses for both schemas", () => {
      const resendResult = resendVerificationSchema.safeParse({ email: "missing-at-symbol" })
      const forgotResult = forgotPasswordSchema.safeParse({ email: "" })

      expect(resendResult.success).toBe(false)
      expect(forgotResult.success).toBe(false)
   })
})

describe("resetPasswordSchema", () => {
   it("accepts a valid token and matching new password", () => {
      const validationResult = resetPasswordSchema.safeParse({
         token: "  one-time-reset-token  ",
         newPassword: "UpdatedPassword123",
         confirmPassword: "UpdatedPassword123",
      })

      expect(validationResult.success).toBe(true)

      if (validationResult.success) {
         expect(validationResult.data.token).toBe("one-time-reset-token")
      }
   })

   it("rejects mismatched confirmation passwords and missing tokens", () => {
      const validationResult = resetPasswordSchema.safeParse({
         token: "   ",
         newPassword: "UpdatedPassword123",
         confirmPassword: "DifferentPassword456",
      })

      expect(validationResult.success).toBe(false)

      if (!validationResult.success) {
         const fieldErrors = extractFieldErrors(validationResult.error)

         expect(fieldErrors.token).toBe("Reset token is missing or invalid")
         expect(fieldErrors.confirmPassword).toBe("Passwords do not match")
      }
   })
})

describe("extractFieldErrors", () => {
   it("retains the first error message per field when a field violates multiple rules", () => {
      const validationResult = createOrganizationSchema.safeParse({
         name: " ",
         slug: "A",
      })

      expect(validationResult.success).toBe(false)

      if (!validationResult.success) {
         const fieldErrors = extractFieldErrors(validationResult.error)

         expect(fieldErrors.name).toBe("Organization name must be at least 2 characters")
         expect(fieldErrors.slug).toBe("Slug must be at least 2 characters")
      }
   })
})

describe("updateProfileSchema and changePasswordSchema", () => {
   it("validates and normalizes profile updates", () => {
      const validationResult = updateProfileSchema.safeParse({
         name: "  Grace Hopper ",
         email: "GRACE@NAVY.MIL",
      })

      expect(validationResult.success).toBe(true)

      if (validationResult.success) {
         expect(validationResult.data.name).toBe("Grace Hopper")
         expect(validationResult.data.email).toBe("grace@navy.mil")
      }
   })

   it("accepts valid password rotation with optional session revocation flag", () => {
      const validationResult = changePasswordSchema.safeParse({
         currentPassword: "OldPassword123",
         newPassword: "NewPassword456",
         confirmPassword: "NewPassword456",
         revokeOtherSessions: true,
      })

      expect(validationResult.success).toBe(true)

      if (validationResult.success) {
         expect(validationResult.data.revokeOtherSessions).toBe(true)
      }
   })

   it("rejects password rotation when current password is empty or confirmation mismatches", () => {
      const validationResult = changePasswordSchema.safeParse({
         currentPassword: "",
         newPassword: "NewPassword456",
         confirmPassword: "MismatchPassword789",
      })

      expect(validationResult.success).toBe(false)

      if (!validationResult.success) {
         const fieldErrors = extractFieldErrors(validationResult.error)

         expect(fieldErrors.currentPassword).toBe("Current password is required")
         expect(fieldErrors.confirmPassword).toBe("Passwords do not match")
      }
   })
})

describe("createOrganizationSchema, inviteMemberSchema, and magicLinkSignInSchema", () => {
   it("accepts lowercase hyphenated organization slugs and rejects uppercase or spaces", () => {
      const validResult = createOrganizationSchema.safeParse({
         name: "Acme Engineering",
         slug: "acme-engineering-2026",
      })
      const uppercaseSlugResult = createOrganizationSchema.safeParse({
         name: "Acme Engineering",
         slug: "Acme-Engineering",
      })
      const spacedSlugResult = createOrganizationSchema.safeParse({
         name: "Acme Engineering",
         slug: "acme engineering",
      })

      expect(validResult.success).toBe(true)
      expect(uppercaseSlugResult.success).toBe(false)
      expect(spacedSlugResult.success).toBe(false)

      if (!uppercaseSlugResult.success) {
         const fieldErrors = extractFieldErrors(uppercaseSlugResult.error)

         expect(fieldErrors.slug).toBe(
            "Slug may only contain lowercase letters, numbers, and hyphens"
         )
      }
   })

   it("validates organization member invitations and restricts role to member or admin", () => {
      const validInvite = inviteMemberSchema.safeParse({
         organizationId: "organization-123",
         email: "NewMember@Example.COM",
         role: "admin",
      })
      const invalidRoleInvite = inviteMemberSchema.safeParse({
         organizationId: "organization-123",
         email: "newmember@example.com",
         role: "superadmin",
      })

      expect(validInvite.success).toBe(true)
      expect(invalidRoleInvite.success).toBe(false)

      if (validInvite.success) {
         expect(validInvite.data.email).toBe("newmember@example.com")
         expect(validInvite.data.role).toBe("admin")
      }
   })

   it("validates passwordless magic link requests and normalizes email", () => {
      const validMagicLink = magicLinkSignInSchema.safeParse({
         email: "Passwordless@Example.COM",
         callbackUrl: "/organizations",
      })
      const invalidMagicLink = magicLinkSignInSchema.safeParse({
         email: "not-a-valid-email",
      })

      expect(validMagicLink.success).toBe(true)
      expect(invalidMagicLink.success).toBe(false)

      if (validMagicLink.success) {
         expect(validMagicLink.data.email).toBe("passwordless@example.com")
         expect(validMagicLink.data.callbackUrl).toBe("/organizations")
      }
   })
})
