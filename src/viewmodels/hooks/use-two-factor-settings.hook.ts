"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import {
   requestDisableTwoFactor,
   requestEnableTwoFactor,
   requestVerifyTwoFactorCode,
   type PendingTwoFactorEnrollment,
   type TwoFactorClientResult,
} from "@services/adapters/two-factor.client"

export type { PendingTwoFactorEnrollment }

/**
 * ViewModel hook coordinating UI state transitions for two-factor enrollment,
 * TOTP verification, and disable flows in the Account Security settings view.
 */
export function useTwoFactorSettings(initialEnabled: boolean) {
   const router = useRouter()
   const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(initialEnabled)
   const [twoFactorPassword, setTwoFactorPassword] = useState("")
   const [pendingEnrollment, setPendingEnrollment] = useState<PendingTwoFactorEnrollment | null>(
      null
   )
   const [confirmationTotpCode, setConfirmationTotpCode] = useState("")
   const [isTwoFactorBusy, setIsTwoFactorBusy] = useState(false)
   const [twoFactorStatusMessage, setTwoFactorStatusMessage] = useState<string | null>(null)
   const [twoFactorErrorMessage, setTwoFactorErrorMessage] = useState<string | null>(null)

   async function runMutation<DataType>(
      submitEvent: FormEvent<HTMLFormElement>,
      executeRequest: () => Promise<TwoFactorClientResult<DataType>>,
      onSuccess: (responseData: DataType) => void
   ) {
      submitEvent.preventDefault()
      setTwoFactorErrorMessage(null)
      setTwoFactorStatusMessage(null)
      setIsTwoFactorBusy(true)
      const mutationResult = await executeRequest()
      setIsTwoFactorBusy(false)

      if (!mutationResult.ok) {
         setTwoFactorErrorMessage(mutationResult.errorMessage)
         return
      }
      onSuccess(mutationResult.data)
   }

   function handleEnableTwoFactor(submitEvent: FormEvent<HTMLFormElement>) {
      return runMutation(
         submitEvent,
         () => requestEnableTwoFactor(twoFactorPassword),
         (enrollmentData) => {
            setPendingEnrollment(enrollmentData)
            setTwoFactorPassword("")
            setTwoFactorStatusMessage(
               "Add the setup URI below to your authenticator app, save your backup codes, and enter a 6-digit code to finish."
            )
         }
      )
   }

   function handleConfirmTwoFactor(submitEvent: FormEvent<HTMLFormElement>) {
      return runMutation(
         submitEvent,
         () => requestVerifyTwoFactorCode(confirmationTotpCode),
         () => {
            setIsTwoFactorEnabled(true)
            setPendingEnrollment(null)
            setConfirmationTotpCode("")
            setTwoFactorStatusMessage("Two-factor authentication is now active on your account.")
            router.refresh()
         }
      )
   }

   function handleDisableTwoFactor(submitEvent: FormEvent<HTMLFormElement>) {
      return runMutation(
         submitEvent,
         () => requestDisableTwoFactor(twoFactorPassword),
         () => {
            setIsTwoFactorEnabled(false)
            setPendingEnrollment(null)
            setTwoFactorPassword("")
            setTwoFactorStatusMessage(
               "Two-factor authentication has been disabled for your account."
            )
            router.refresh()
         }
      )
   }

   function handleCancelEnrollment() {
      setPendingEnrollment(null)
      setConfirmationTotpCode("")
      setTwoFactorErrorMessage(null)
   }

   return {
      isTwoFactorEnabled,
      twoFactorPassword,
      setTwoFactorPassword,
      pendingEnrollment,
      confirmationTotpCode,
      setConfirmationTotpCode,
      isTwoFactorBusy,
      twoFactorStatusMessage,
      twoFactorErrorMessage,
      handleEnableTwoFactor,
      handleConfirmTwoFactor,
      handleDisableTwoFactor,
      handleCancelEnrollment,
   }
}
