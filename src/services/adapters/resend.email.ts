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
      this.resendClient = new Resend(resendApiKey.trim())
      this.senderAddress = senderAddress.trim()
   }

   /**
    * Validates the outbound email payload and dispatches it through Resend,
    * normalizing provider responses and errors into EmailDeliveryResult while
    * emitting structured server logs for observability.
    */
   public async sendEmail(emailMessage: EmailMessage): Promise<EmailDeliveryResult> {
      const parsedMessage = emailMessageSchema.safeParse(emailMessage)

      if (!parsedMessage.success) {
         const validationMessage =
            parsedMessage.error.issues[0]?.message ?? "Invalid email payload."
         console.error("[ResendEmailAdapter] Invalid outbound email payload", {
            from: this.senderAddress,
            errorMessage: validationMessage,
         })

         return {
            delivered: false,
            provider: "resend",
            messageId: null,
            errorMessage: validationMessage,
         }
      }

      try {
         const sendResponse = await this.resendClient.emails.send({
            from: this.senderAddress,
            to: parsedMessage.data.recipientEmail,
            subject: parsedMessage.data.subject,
            html: parsedMessage.data.htmlBody,
            text: parsedMessage.data.textBody,
         })

         if (sendResponse.error) {
            console.error("[ResendEmailAdapter] Provider rejected email delivery", {
               from: this.senderAddress,
               to: parsedMessage.data.recipientEmail,
               errorName: sendResponse.error.name,
               errorMessage: sendResponse.error.message,
            })

            return {
               delivered: false,
               provider: "resend",
               messageId: null,
               errorMessage: sendResponse.error.message,
            }
         }

         const deliveredMessageId = sendResponse.data?.id ?? null

         console.info("[ResendEmailAdapter] Outbound email delivered", {
            messageId: deliveredMessageId,
            from: this.senderAddress,
            to: parsedMessage.data.recipientEmail,
            subject: parsedMessage.data.subject,
         })

         return {
            delivered: true,
            provider: "resend",
            messageId: deliveredMessageId,
            errorMessage: null,
         }
      } catch (deliveryError: unknown) {
         const errorMessage =
            deliveryError instanceof Error ? deliveryError.message : "Unexpected Resend SDK error."

         console.error("[ResendEmailAdapter] Unexpected delivery exception", {
            from: this.senderAddress,
            to: parsedMessage.data.recipientEmail,
            errorMessage,
         })

         return {
            delivered: false,
            provider: "resend",
            messageId: null,
            errorMessage,
         }
      }
   }
}
