import { describe, expect, it } from "bun:test"
import { hasPermission, PERMISSION_CODES } from "@models/permission.model"
import { ConsoleEmailAdapter } from "@services/adapters/console.email"
import { buildFoundationOverview } from "@viewmodels/mappers/foundation.mapper"

describe("buildFoundationOverview", () => {
   it("maps console email provider and architecture layers into an immutable overview model", () => {
      const overviewModel = buildFoundationOverview({
         environmentMode: "test",
         emailProvider: "console",
         authEndpointPath: "/api/auth/ok",
      })

      expect(overviewModel.applicationTitle).toBe("Better Auth Use Case")
      expect(overviewModel.emailProviderLabel).toBe("Console (Local)")
      expect(overviewModel.authEndpointPath).toBe("/api/auth/ok")
      expect(overviewModel.architectureLayers.length).toBe(5)
   })

   it("normalizes blank environment mode to development and labels resend provider", () => {
      const overviewModel = buildFoundationOverview({
         environmentMode: "   ",
         emailProvider: "resend",
         authEndpointPath: "/api/auth/ok",
      })

      expect(overviewModel.environmentMode).toBe("development")
      expect(overviewModel.emailProviderLabel).toBe("Resend (Production)")
   })
})

describe("hasPermission", () => {
   it("evaluates granular permission codes without hardcoded role strings", () => {
      const grantedPermissions = new Set([PERMISSION_CODES.PROFILE_READ])

      expect(hasPermission(grantedPermissions, PERMISSION_CODES.PROFILE_READ)).toBe(true)
      expect(hasPermission(grantedPermissions, PERMISSION_CODES.SECURITY_MANAGE)).toBe(false)
   })
})

describe("ConsoleEmailAdapter", () => {
   it("delivers valid email messages locally and rejects malformed recipient emails", async () => {
      const emailAdapter = new ConsoleEmailAdapter("noreply@example.com")

      const validDelivery = await emailAdapter.sendEmail({
         recipientEmail: "engineer@example.com",
         subject: "Verify your account",
         htmlBody: "<p>Welcome to Better Auth Use Case</p>",
      })

      expect(validDelivery.delivered).toBe(true)
      expect(validDelivery.provider).toBe("console")
      expect(validDelivery.messageId).toMatch(/^console-/)

      const invalidDelivery = await emailAdapter.sendEmail({
         recipientEmail: "not-an-email",
         subject: "Verify your account",
         htmlBody: "<p>Welcome</p>",
      })

      expect(invalidDelivery.delivered).toBe(false)
      expect(invalidDelivery.errorMessage).not.toBeNull()
   })
})
