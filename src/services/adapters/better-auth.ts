import { passkey } from "@better-auth/passkey"
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { nextCookies } from "better-auth/next-js"
import { magicLink, organization, twoFactor } from "better-auth/plugins"
import { ENV } from "varlock/env"
import type { AuthSessionSnapshot } from "@models/auth.model"
import type { AuthSessionReader } from "@services/ports/auth.port"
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
 * adapter, email/password verification and reset flows, conditional GitHub and
 * Google OAuth providers with account linking, Two-Factor, Magic Link, Passkey,
 * Organization plugins, and the Next.js App Router cookie plugin registered last.
 */
export const betterAuthInstance = betterAuth({
   database: prismaAdapter(prismaClient, {
      provider: "postgresql",
   }),
   secret: ENV.BETTER_AUTH_SECRET,
   baseURL: ENV.BETTER_AUTH_URL,
   emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      async sendResetPassword(resetPasswordPayload) {
         const emailService = createEmailService()
         await emailService.sendEmail({
            recipientEmail: resetPasswordPayload.user.email,
            subject: "Reset your Better Auth Use Case password",
            htmlBody: `<p>Use the link below to reset your password:</p><p><a href="${resetPasswordPayload.url}">Reset password</a></p>`,
            textBody: `Use the link below to reset your password: ${resetPasswordPayload.url}`,
         })
      },
   },
   emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      async sendVerificationEmail(verificationPayload) {
         const emailService = createEmailService()
         await emailService.sendEmail({
            recipientEmail: verificationPayload.user.email,
            subject: "Verify your Better Auth Use Case email address",
            htmlBody: `<p>Confirm your email address by visiting the link below:</p><p><a href="${verificationPayload.url}">Verify email address</a></p>`,
            textBody: `Confirm your email address by visiting: ${verificationPayload.url}`,
         })
      },
   },
   user: {
      changeEmail: {
         enabled: true,
      },
   },
   socialProviders: buildSocialProviders(),
   account: {
      accountLinking: {
         enabled: true,
         trustedProviders: ["github", "google"],
      },
   },
   session: {
      cookieCache: {
         enabled: true,
         maxAge: FIVE_MINUTES_IN_SECONDS,
      },
   },
   plugins: [
      twoFactor({
         issuer: APPLICATION_ISSUER_NAME,
      }),
      magicLink({
         async sendMagicLink(magicLinkPayload) {
            const emailService = createEmailService()
            await emailService.sendEmail({
               recipientEmail: magicLinkPayload.email,
               subject: "Your Better Auth Use Case magic sign-in link",
               htmlBody: `<p>Sign in without a password using the link below:</p><p><a href="${magicLinkPayload.url}">Sign in with magic link</a></p>`,
               textBody: `Sign in without a password using this link: ${magicLinkPayload.url}`,
            })
         },
      }),
      passkey({
         rpName: APPLICATION_ISSUER_NAME,
      }),
      organization({
         async sendInvitationEmail(invitationPayload) {
            const emailService = createEmailService()
            const invitationUrl = `${ENV.BETTER_AUTH_URL}/organizations/invitations/${invitationPayload.id}`
            await emailService.sendEmail({
               recipientEmail: invitationPayload.email,
               subject: `You are invited to join ${invitationPayload.organization.name}`,
               htmlBody: `<p>${invitationPayload.inviter.user.name} invited you to join <strong>${invitationPayload.organization.name}</strong>.</p><p><a href="${invitationUrl}">Accept invitation</a></p>`,
               textBody: `${invitationPayload.inviter.user.name} invited you to join ${invitationPayload.organization.name}: ${invitationUrl}`,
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
   async getCurrentSession(requestHeaders: Headers): Promise<AuthSessionSnapshot | null> {
      const rawSessionResponse = await betterAuthInstance.api.getSession({
         headers: requestHeaders,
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
