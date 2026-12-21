import { ENV } from "varlock/env"
import type { EmailService } from "@services/ports/email.port"
import { ConsoleEmailAdapter } from "@services/adapters/console.email"
import { ResendEmailAdapter } from "@services/adapters/resend.email"

/**
 * Resolves the active EmailService implementation from varlock-validated
 * environment configuration. Defaults to ConsoleEmailAdapter when local console
 * delivery is configured or when no Resend API key is provided.
 */
export function createEmailService(): EmailService {
   const emailProvider = ENV.EMAIL_PROVIDER
   const senderAddress = ENV.EMAIL_FROM
   const resendApiKey = ENV.RESEND_API_KEY

   if (emailProvider === "resend" && resendApiKey) {
      return new ResendEmailAdapter(resendApiKey, senderAddress)
   }

   return new ConsoleEmailAdapter(senderAddress)
}
