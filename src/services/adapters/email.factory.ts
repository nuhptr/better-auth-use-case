import { ENV } from "varlock/env"
import type { EmailDeliveryResult, EmailMessage } from "@models/auth.model"
import type { EmailService } from "@services/ports/email.port"
import { ConsoleEmailAdapter } from "@services/adapters/console.email"
import { ResendEmailAdapter } from "@services/adapters/resend.email"

/**
 * Resolves the active EmailService implementation from varlock-validated
 * environment configuration. Defaults to ConsoleEmailAdapter when local console
 * delivery is configured or when no Resend API key is provided.
 */
export function createEmailService(): EmailService {
   const emailProvider = ENV.EMAIL_PROVIDER.trim()
   const senderAddress = ENV.EMAIL_FROM.trim()
   const resendApiKey = ENV.RESEND_API_KEY?.trim()

   if (emailProvider === "resend" && resendApiKey) {
      return new ResendEmailAdapter(resendApiKey, senderAddress)
   }

   if (emailProvider === "resend" && !resendApiKey) {
      console.warn(
         "[EmailFactory] EMAIL_PROVIDER is set to 'resend' but RESEND_API_KEY is empty; falling back to ConsoleEmailAdapter."
      )
   }

   return new ConsoleEmailAdapter(senderAddress)
}

/**
 * Dispatches a transactional email through the configured EmailService adapter
 * and throws a descriptive error when delivery fails so callers never swallow
 * failed provider responses silently.
 */
export async function dispatchTransactionalEmail(
   emailMessage: EmailMessage
): Promise<EmailDeliveryResult> {
   const emailService = createEmailService()
   const deliveryResult = await emailService.sendEmail(emailMessage)

   if (!deliveryResult.delivered) {
      const failureReason = deliveryResult.errorMessage ?? "Transactional email delivery failed."

      console.error("[EmailFactory] Transactional email delivery failed", {
         provider: deliveryResult.provider,
         recipientEmail: emailMessage.recipientEmail,
         subject: emailMessage.subject,
         errorMessage: failureReason,
      })

      throw new Error(failureReason)
   }

   return deliveryResult
}
