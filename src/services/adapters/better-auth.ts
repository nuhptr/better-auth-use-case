import { passkey } from "@better-auth/passkey"
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { nextCookies } from "better-auth/next-js"
import { haveIBeenPwned, magicLink, organization, twoFactor } from "better-auth/plugins"
import { ENV } from "varlock/env"
import type { AuthSessionSnapshot } from "@models/auth.model"
import { escapeHtml, sanitizeEmailLinkUrl } from "@models/security.model"
import type { AuthSessionReader, SessionReadOptions } from "@services/ports/auth.port"
import { createEmailService } from "@services/adapters/email.factory"
import { prismaClient } from "@services/adapters/prisma.client"

const FIVE_MINUTES_IN_SECONDS = 5 * 60
const APPLICATION_ISSUER_NAME = "Better Auth Use Case"

interface SocialProviderCredentials {
   readonly clientId: string
   readonly clientSecret: string
}

interface ConfiguredSocialProviders {
   github?: SocialProviderCredentials
   google?: SocialProviderCredentials
}

/**
 * Builds the conditional OAuth social providers map from varlock-validated
 * environment variables, enabling each provider only when both its client ID
 * and client secret are present.
 */
function buildSocialProviders(): ConfiguredSocialProviders {
   const configuredProviders: ConfiguredSocialProviders = {}

   if (ENV.GITHUB_CLIENT_ID && ENV.GITHUB_CLIENT_SECRET) {
      configuredProviders.github = {
         clientId: ENV.GITHUB_CLIENT_ID,
         clientSecret: ENV.GITHUB_CLIENT_SECRET,
      }
   }

   if (ENV.GOOGLE_CLIENT_ID && ENV.GOOGLE_CLIENT_SECRET) {
      configuredProviders.google = {
         clientId: ENV.GOOGLE_CLIENT_ID,
         clientSecret: ENV.GOOGLE_CLIENT_SECRET,
      }
   }

   return configuredProviders
}

/**
 * Primary Better Auth server engine configured with the Prisma v7 PostgreSQL
 * adapter, trusted origins, sliding rate limiting, Have I Been Pwned password
 * breach protection, email/password verification and reset flows, conditional
 * GitHub and Google OAuth providers with account linking, Two-Factor, Magic
 * Link, Passkey, Organization plugins, and the Next.js App Router cookie plugin
 * registered last.
 */
export const betterAuthInstance = betterAuth({
   database: prismaAdapter(prismaClient, {
      provider: "postgresql",
   }),
   secret: ENV.BETTER_AUTH_SECRET,
   baseURL: ENV.BETTER_AUTH_URL,
   trustedOrigins: [ENV.BETTER_AUTH_URL, ENV.NEXT_PUBLIC_APP_URL],
   rateLimit: {
      enabled: true,
      window: 60,
      max: 30,
      customRules: {
         "/sign-in/email": {
            window: 60,
            max: 5,
         },
         "/two-factor/*": {
            window: 60,
            max: 5,
         },
         "/request-password-reset": {
            window: 60,
            max: 3,
         },
         "/sign-in/magic-link": {
            window: 60,
            max: 3,
         },
      },
   },
   emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      requireEmailVerification: true,
      async sendResetPassword(resetPasswordPayload) {
         const emailService = createEmailService()
         const safeResetUrl = sanitizeEmailLinkUrl(resetPasswordPayload.url)
         const escapedResetUrl = escapeHtml(safeResetUrl)

         await emailService.sendEmail({
            recipientEmail: resetPasswordPayload.user.email,
            subject: "Reset your Better Auth Use Case password",
            htmlBody: `<p>Use the link below to reset your password:</p><p><a href="${escapedResetUrl}">Reset password</a></p>`,
            textBody: `Use the link below to reset your password: ${safeResetUrl}`,
         })
      },
   },
   emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      async sendVerificationEmail(verificationPayload) {
         const emailService = createEmailService()
         const safeVerificationUrl = sanitizeEmailLinkUrl(verificationPayload.url)
         const escapedVerificationUrl = escapeHtml(safeVerificationUrl)

         await emailService.sendEmail({
            recipientEmail: verificationPayload.user.email,
            subject: "Verify your Better Auth Use Case email address",
            htmlBody: `<p>Confirm your email address by visiting the link below:</p><p><a href="${escapedVerificationUrl}">Verify email address</a></p>`,
            textBody: `Confirm your email address by visiting: ${safeVerificationUrl}`,
         })
      },
   },
   user: {
      changeEmail: {
         enabled: true,
         async sendChangeEmailConfirmation(changeEmailPayload) {
            const emailService = createEmailService()
            const safeConfirmationUrl = sanitizeEmailLinkUrl(changeEmailPayload.url)
            const escapedConfirmationUrl = escapeHtml(safeConfirmationUrl)
            const escapedNewEmail = escapeHtml(changeEmailPayload.newEmail)

            await emailService.sendEmail({
               recipientEmail: changeEmailPayload.user.email,
               subject: "Confirm your Better Auth Use Case email change",
               htmlBody: `<p>A request was made to change your email address to <strong>${escapedNewEmail}</strong>.</p><p><a href="${escapedConfirmationUrl}">Confirm email change</a></p>`,
               textBody: `A request was made to change your email address to ${changeEmailPayload.newEmail}. Confirm here: ${safeConfirmationUrl}`,
            })
         },
      },
   },
   socialProviders: buildSocialProviders(),
   account: {
      accountLinking: {
         enabled: true,
         trustedProviders: ["github", "google"],
         allowDifferentEmails: true,
      },
   },
   onAPIError: {
      errorURL: "/auth/error",
   },
   session: {
      cookieCache: {
         enabled: true,
         maxAge: FIVE_MINUTES_IN_SECONDS,
      },
   },
   plugins: [
      haveIBeenPwned(),
      twoFactor({
         issuer: APPLICATION_ISSUER_NAME,
      }),
      magicLink({
         async sendMagicLink(magicLinkPayload) {
            const emailService = createEmailService()
            const safeMagicLinkUrl = sanitizeEmailLinkUrl(magicLinkPayload.url)
            const escapedMagicLinkUrl = escapeHtml(safeMagicLinkUrl)

            await emailService.sendEmail({
               recipientEmail: magicLinkPayload.email,
               subject: "Your Better Auth Use Case magic sign-in link",
               htmlBody: `<p>Sign in without a password using the link below:</p><p><a href="${escapedMagicLinkUrl}">Sign in with magic link</a></p>`,
               textBody: `Sign in without a password using this link: ${safeMagicLinkUrl}`,
            })
         },
      }),
      passkey({
         rpName: APPLICATION_ISSUER_NAME,
      }),
      organization({
         async sendInvitationEmail(invitationPayload) {
            const emailService = createEmailService()
            const rawInvitationUrl = `${ENV.BETTER_AUTH_URL}/organizations/accept-invitation/${encodeURIComponent(invitationPayload.id)}`
            const safeInvitationUrl = sanitizeEmailLinkUrl(rawInvitationUrl)
            const escapedInvitationUrl = escapeHtml(safeInvitationUrl)
            const escapedInviterName = escapeHtml(invitationPayload.inviter.user.name)
            const escapedOrganizationName = escapeHtml(invitationPayload.organization.name)

            await emailService.sendEmail({
               recipientEmail: invitationPayload.email,
               subject: `You are invited to join ${invitationPayload.organization.name}`,
               htmlBody: `<p>${escapedInviterName} invited you to join <strong>${escapedOrganizationName}</strong>.</p><p><a href="${escapedInvitationUrl}">Accept invitation</a></p>`,
               textBody: `${invitationPayload.inviter.user.name} invited you to join ${invitationPayload.organization.name}: ${safeInvitationUrl}`,
            })
         },
      }),
      nextCookies(),
   ],
})

/**
 * Concrete AuthSessionReader adapter delegating session lookups to Better Auth.
 * High-level ViewModels and Server Components depend on the AuthSessionReader
 * port instead of coupling directly to Better Auth internals.
 */
export const betterAuthSessionReader: AuthSessionReader = {
   async getCurrentSession(
      requestHeaders: Headers,
      readOptions?: SessionReadOptions
   ): Promise<AuthSessionSnapshot | null> {
      const rawSessionResponse = await betterAuthInstance.api.getSession({
         headers: requestHeaders,
         query: readOptions?.disableCookieCache
            ? {
                 disableCookieCache: true,
              }
            : undefined,
      })

      if (!rawSessionResponse) {
         return null
      }

      return {
         user: {
            id: rawSessionResponse.user.id,
            email: rawSessionResponse.user.email,
            name: rawSessionResponse.user.name ?? null,
            emailVerified: rawSessionResponse.user.emailVerified,
            image: rawSessionResponse.user.image ?? null,
         },
         session: {
            sessionId: rawSessionResponse.session.id,
            userId: rawSessionResponse.session.userId,
            expiresAt: new Date(rawSessionResponse.session.expiresAt),
         },
      }
   },
}
