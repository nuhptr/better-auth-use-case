import { passkey } from "@better-auth/passkey"
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { haveIBeenPwned, magicLink, organization, twoFactor } from "better-auth/plugins"
import { tanstackStartCookies } from "better-auth/tanstack-start"
import { ENV } from "varlock/env"
import type { AuthSessionSnapshot } from "@models/auth"
import {
   sendAccountVerificationEmail,
   sendEmailChangeConfirmationEmail,
   sendMagicLinkSignInEmail,
   sendOrganizationInvitationEmail,
   sendPasswordResetEmail,
} from "@services/adapters/better-auth-emails"
import { prismaClient } from "@services/adapters/prisma.server"
import type { AuthSessionReader, SessionReadOptions } from "@services/ports/auth"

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
 * environment variables, enabling each provider only when both credentials exist.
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
 * Primary Better Auth server engine configured with Prisma v7 PostgreSQL,
 * trusted origins, sliding rate limiting, Have I Been Pwned protection, OAuth
 * linking, Two-Factor, Magic Link, Passkey, Organization, and TanStack Start
 * cookie propagation registered last.
 */
export const betterAuthInstance = betterAuth({
   database: prismaAdapter(prismaClient, { provider: "postgresql" }),
   secret: ENV.BETTER_AUTH_SECRET,
   baseURL: ENV.BETTER_AUTH_URL,
   trustedOrigins: [ENV.BETTER_AUTH_URL, ENV.APP_URL],
   rateLimit: {
      enabled: true,
      window: 60,
      max: 30,
      customRules: {
         "/sign-in/email": { window: 60, max: 5 },
         "/two-factor/*": { window: 60, max: 5 },
         "/request-password-reset": { window: 60, max: 3 },
         "/sign-in/magic-link": { window: 60, max: 3 },
      },
   },
   emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      requireEmailVerification: true,
      sendResetPassword: sendPasswordResetEmail,
   },
   emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: sendAccountVerificationEmail,
   },
   user: {
      changeEmail: {
         enabled: true,
         sendChangeEmailConfirmation: sendEmailChangeConfirmationEmail,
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
   onAPIError: { errorURL: "/auth/error" },
   session: { cookieCache: { enabled: true, maxAge: FIVE_MINUTES_IN_SECONDS } },
   plugins: [
      haveIBeenPwned(),
      twoFactor({ issuer: APPLICATION_ISSUER_NAME }),
      magicLink({ sendMagicLink: sendMagicLinkSignInEmail }),
      passkey({ rpName: APPLICATION_ISSUER_NAME }),
      organization({ sendInvitationEmail: sendOrganizationInvitationEmail }),
      tanstackStartCookies(),
   ],
})

/**
 * Concrete AuthSessionReader adapter delegating session lookups to Better Auth.
 */
export const betterAuthSessionReader: AuthSessionReader = {
   async getCurrentSession(
      requestHeaders: Headers,
      readOptions?: SessionReadOptions
   ): Promise<AuthSessionSnapshot | null> {
      const rawSessionResponse = await betterAuthInstance.api.getSession({
         headers: requestHeaders,
         query: readOptions?.disableCookieCache ? { disableCookieCache: true } : undefined,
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
