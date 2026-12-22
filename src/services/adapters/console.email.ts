import { emailMessageSchema, type EmailDeliveryResult, type EmailMessage } from "@models/auth.model"
import type { EmailService } from "@services/ports/email.port"

/**
 * Local development and offline test adapter for EmailService.
 * Logs validated transactional emails to standard output without requiring
 * external API keys or network calls.
 */
export class ConsoleEmailAdapter implements EmailService {
   private readonly senderAddress: string

   /**
    * Initializes the console email adapter with the configured sender address.
    */
   public constructor(senderAddress: string) {
      this.senderAddress = senderAddress
   }

   /**
    * Validates and logs the outbound email payload, returning a deterministic
    * local delivery confirmation.
    */
   public async sendEmail(emailMessage: EmailMessage): Promise<EmailDeliveryResult> {
      const parsedMessage = emailMessageSchema.safeParse(emailMessage)

      if (!parsedMessage.success) {
         return {
            delivered: false,
            provider: "console",
            messageId: null,
            errorMessage: parsedMessage.error.issues[0]?.message ?? "Invalid email payload.",
         }
      }

      const localMessageId = `console-${crypto.randomUUID()}`

      console.info("[ConsoleEmailAdapter] Outbound transactional email", {
         messageId: localMessageId,
         from: this.senderAddress,
         to: parsedMessage.data.recipientEmail,
         subject: parsedMessage.data.subject,
         textBody: parsedMessage.data.textBody,
      })

      return {
         delivered: true,
         provider: "console",
         messageId: localMessageId,
         errorMessage: null,
      }
   }
}
