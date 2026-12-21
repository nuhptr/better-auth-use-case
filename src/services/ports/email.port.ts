import type { EmailDeliveryResult, EmailMessage } from "@models/auth.model"

/**
 * Port interface for transactional authentication email delivery.
 * Concrete adapters (console, Resend) implement this contract so ViewModels
 * and auth workflows remain decoupled from external email SDKs.
 */
export interface EmailService {
   /**
    * Sends a single transactional email message and returns a normalized
    * delivery result without throwing provider-specific exceptions.
    */
   sendEmail(emailMessage: EmailMessage): Promise<EmailDeliveryResult>
}
