"use client"

import { betterAuthClient } from "@services/adapters/better-auth.client"

/**
 * Ephemeral two-factor enrollment details returned by Better Auth before the
 * user confirms their authenticator app with a 6-digit TOTP code.
 */
export interface PendingTwoFactorEnrollment {
   readonly totpUri: string
   readonly backupCodes: readonly string[]
}

/**
 * Result union returned by client-side two-factor mutations.
 */
export type TwoFactorClientResult<DataType = undefined> =
   | { readonly ok: true; readonly data: DataType }
   | { readonly ok: false; readonly errorMessage: string }

/**
 * Creates a typed failure result payload for client two-factor operations.
 */
function buildFailureResult<DataType>(errorMessage: string): TwoFactorClientResult<DataType> {
   return { ok: false, errorMessage }
}

/**
 * Executes a client-side Better Auth mutation and normalizes thrown errors into
 * a typed `TwoFactorClientResult` failure payload.
 */
async function executeClientRequest<DataType>(
   operation: () => Promise<TwoFactorClientResult<DataType>>,
   fallbackMessage: string
): Promise<TwoFactorClientResult<DataType>> {
   try {
      return await operation()
   } catch (caughtError: unknown) {
      return buildFailureResult(
         caughtError instanceof Error ? caughtError.message : fallbackMessage
      )
   }
}

/**
 * Starts Better Auth TOTP enrollment with the user's current password and
 * returns the provisioning URI and single-use backup recovery codes.
 */
export async function requestEnableTwoFactor(
   password: string
): Promise<TwoFactorClientResult<PendingTwoFactorEnrollment>> {
   if (password.trim().length === 0) {
      return buildFailureResult("Enter your current password to enable two-factor authentication.")
   }
   return executeClientRequest(async () => {
      const enableResponse = await betterAuthClient.twoFactor.enable({ password })
      const data = enableResponse.data
      if (enableResponse.error || !data || !("totpURI" in data) || !("backupCodes" in data)) {
         return buildFailureResult(
            enableResponse.error?.message ??
               "Unable to start two-factor enrollment. Verify your password and try again."
         )
      }
      return { ok: true, data: { totpUri: data.totpURI, backupCodes: data.backupCodes } }
   }, "Unable to start two-factor enrollment.")
}

/**
 * Confirms a pending TOTP enrollment using a 6-digit authenticator code.
 */
export async function requestVerifyTwoFactorCode(rawCode: string): Promise<TwoFactorClientResult> {
   const trimmedCode = rawCode.trim()
   if (!/^\d{6}$/.test(trimmedCode)) {
      return buildFailureResult("Enter a valid 6-digit authenticator code to confirm enrollment.")
   }
   return executeClientRequest(async () => {
      const verifyResponse = await betterAuthClient.twoFactor.verifyTotp({ code: trimmedCode })
      if (verifyResponse.error) {
         return buildFailureResult(
            verifyResponse.error.message ??
               "The confirmation code was not accepted. Check your authenticator clock and try again."
         )
      }
      return { ok: true, data: undefined }
   }, "Unable to verify two-factor enrollment.")
}

/**
 * Disables two-factor authentication for the current account after confirming
 * the user's password.
 */
export async function requestDisableTwoFactor(password: string): Promise<TwoFactorClientResult> {
   if (password.trim().length === 0) {
      return buildFailureResult("Enter your current password to disable two-factor authentication.")
   }
   return executeClientRequest(async () => {
      const disableResponse = await betterAuthClient.twoFactor.disable({ password })
      if (disableResponse.error) {
         return buildFailureResult(
            disableResponse.error.message ??
               "Unable to disable two-factor authentication. Verify your password and try again."
         )
      }
      return { ok: true, data: undefined }
   }, "Unable to disable two-factor authentication.")
}
