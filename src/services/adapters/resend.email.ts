import { Resend } from "resend"
import { emailMessageSchema, type EmailDeliveryResult, type EmailMessage } from "@models/auth.model"
import type { EmailService } from "@services/ports/email.port"

/**
 * Production EmailService adapter backed by the Resend SDK.
 * Dependencies (API key and sender address) are injected at construction time
 * to keep the adapter testable and decoupled from global environment state.
 */
export class ResendEmailAdapter implements EmailService {
   private readonly resendClient: Resend
   private readonly senderAddress: string

   /**
    * Creates a Resend email adapter using the injected API key and sender.
    */
   public constructor(resendApiKey: string, senderAddress: string) {
      this.resendClient = new Resend(resendApiKey)
      this.senderAddress = senderAddress
   }

   /**
    * Validates the outbound email payload and dispatches it through Resend,
    * normalizing provider responses and errors into EmailDeliveryResult.
    */
   public async sendEmail(emailMessage: EmailMessage): Promise<EmailDeliveryResult> {
      const parsedMessage = emailMessageSchema.safeParse(emailMessage)

      if (!parsedMessage.success) {
         return {
            delivered: false,
            provider: "resend",
            messageId: null,
            errorMessage: parsedMessage.error.issues[0]?.message ?? "Invalid email payload.",
         }
      }

      const sendResponse = await this.resendClient.emails.send({
         from: this.senderAddress,
         to: parsedMessage.data.recipientEmail,
         subject: parsedMessage.data.subject,
         html: parsedMessage.data.htmlBody,
         text: parsedMessage.data.textBody,
      })

      if (sendResponse.error) {
         return {
            delivered: false,
            provider: "resend",
            messageId: null,
            errorMessage: sendResponse.error.message,
         }
      }

      return {
         delivered: true,
         provider: "resend",
         messageId: sendResponse.data?.id ?? null,
         errorMessage: null,
      }
   }
}
