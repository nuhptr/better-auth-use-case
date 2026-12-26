import { useMutation } from "@tanstack/react-query"
import { useRouter } from "@tanstack/react-router"
import { sanitizeCallbackUrl } from "@models/routes"
import { betterAuthClient } from "@services/adapters/auth-client"
import {
   requestDisableTwoFactor,
   requestEnableTwoFactor,
   requestVerifyTwoFactorCode,
   type PendingTwoFactorEnrollment,
} from "@services/adapters/two-factor"

export type { PendingTwoFactorEnrollment }

/**
 * Supported verification modes during the two-factor sign-in challenge.
 */
export type TwoFactorVerificationMode = "totp" | "backup"

/**
 * Payload submitted to verify a two-factor sign-in challenge.
 */
export interface TwoFactorChallengeInput {
   readonly verificationMode: TwoFactorVerificationMode
   readonly verificationCode: string
}

/**
 * TanStack Query mutation initiating TOTP enrollment with password confirmation.
 */
export function useEnableTwoFactorMutation() {
   return useMutation({
      mutationFn: async (password: string): Promise<PendingTwoFactorEnrollment> => {
         const enableResult = await requestEnableTwoFactor(password)

         if (!enableResult.ok) {
            throw new Error(enableResult.errorMessage)
         }

         return enableResult.data
      },
   })
}

/**
 * TanStack Query mutation confirming a 6-digit TOTP code to activate 2FA.
 */
export function useVerifyTwoFactorMutation() {
   const router = useRouter()

   return useMutation({
      mutationFn: async (totpCode: string) => {
         const verifyResult = await requestVerifyTwoFactorCode(totpCode)

         if (!verifyResult.ok) {
            throw new Error(verifyResult.errorMessage)
         }

         return verifyResult.data
      },
      onSuccess: async () => {
         await router.invalidate()
      },
   })
}

/**
 * TanStack Query mutation disabling active 2FA after password confirmation.
 */
export function useDisableTwoFactorMutation() {
   const router = useRouter()

   return useMutation({
      mutationFn: async (password: string) => {
         const disableResult = await requestDisableTwoFactor(password)

         if (!disableResult.ok) {
            throw new Error(disableResult.errorMessage)
         }

         return disableResult.data
      },
      onSuccess: async () => {
         await router.invalidate()
      },
   })
}

/**
 * TanStack Query mutation completing a TOTP or backup-code sign-in challenge
 * and navigating to the sanitized destination URL.
 */
export function useTwoFactorChallengeMutation(callbackUrl?: string) {
   const router = useRouter()

   return useMutation({
      mutationFn: async ({ verificationMode, verificationCode }: TwoFactorChallengeInput) => {
         const trimmedCode = verificationCode.trim()

         if (trimmedCode.length === 0) {
            throw new Error(
               verificationMode === "totp"
                  ? "Enter the 6-digit code from your authenticator app."
                  : "Enter one of your backup recovery codes."
            )
         }

         if (verificationMode === "totp" && !/^\d{6}$/.test(trimmedCode)) {
            throw new Error("Authenticator codes must be exactly 6 digits.")
         }

         const verificationResult =
            verificationMode === "totp"
               ? await betterAuthClient.twoFactor.verifyTotp({ code: trimmedCode })
               : await betterAuthClient.twoFactor.verifyBackupCode({ code: trimmedCode })

         if (verificationResult.error) {
            throw new Error(
               verificationResult.error.message ??
                  "The verification code is invalid or expired. Please try again."
            )
         }

         return verificationResult.data
      },
      onSuccess: async () => {
         await router.invalidate()
         await router.navigate({ to: sanitizeCallbackUrl(callbackUrl) })
      },
   })
}
