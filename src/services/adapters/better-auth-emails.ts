import { ENV } from "varlock/env"
import { escapeHtml, sanitizeEmailLinkUrl } from "@models/security"
import { dispatchTransactionalEmail } from "@services/adapters/email.factory"

/**
 * Dispatches a password reset email with HTML-escaped and URL-sanitized links.
 */
export async function sendPasswordResetEmail(resetPayload: {
   readonly user: { readonly email: string }
   readonly url: string
}): Promise<void> {
   const safeResetUrl = sanitizeEmailLinkUrl(resetPayload.url)
   const escapedResetUrl = escapeHtml(safeResetUrl)

   await dispatchTransactionalEmail({
      recipientEmail: resetPayload.user.email,
      subject: "Reset your Better Auth Use Case password",
      htmlBody: `<p>Use the link below to reset your password:</p><p><a href="${escapedResetUrl}">Reset password</a></p>`,
      textBody: `Use the link below to reset your password: ${safeResetUrl}`,
   })
}

/**
 * Dispatches an email verification message during sign-up or resend requests.
 */
export async function sendAccountVerificationEmail(verificationPayload: {
   readonly user: { readonly email: string }
   readonly url: string
}): Promise<void> {
   const safeVerificationUrl = sanitizeEmailLinkUrl(verificationPayload.url)
   const escapedVerificationUrl = escapeHtml(safeVerificationUrl)

   await dispatchTransactionalEmail({
      recipientEmail: verificationPayload.user.email,
      subject: "Verify your Better Auth Use Case email address",
      htmlBody: `<p>Confirm your email address by visiting the link below:</p><p><a href="${escapedVerificationUrl}">Verify email address</a></p>`,
      textBody: `Confirm your email address by visiting: ${safeVerificationUrl}`,
   })
}

/**
 * Dispatches a confirmation email when a user requests an email address change.
 */
export async function sendEmailChangeConfirmationEmail(changeEmailPayload: {
   readonly user: { readonly email: string }
   readonly newEmail: string
   readonly url: string
}): Promise<void> {
   const safeConfirmationUrl = sanitizeEmailLinkUrl(changeEmailPayload.url)
   const escapedConfirmationUrl = escapeHtml(safeConfirmationUrl)
   const escapedNewEmail = escapeHtml(changeEmailPayload.newEmail)

   await dispatchTransactionalEmail({
      recipientEmail: changeEmailPayload.user.email,
      subject: "Confirm your Better Auth Use Case email change",
      htmlBody: `<p>A request was made to change your email address to <strong>${escapedNewEmail}</strong>.</p><p><a href="${escapedConfirmationUrl}">Confirm email change</a></p>`,
      textBody: `A request was made to change your email address to ${changeEmailPayload.newEmail}. Confirm here: ${safeConfirmationUrl}`,
   })
}

/**
 * Dispatches a passwordless magic sign-in link email.
 */
export async function sendMagicLinkSignInEmail(magicLinkPayload: {
   readonly email: string
   readonly url: string
}): Promise<void> {
   const safeMagicLinkUrl = sanitizeEmailLinkUrl(magicLinkPayload.url)
   const escapedMagicLinkUrl = escapeHtml(safeMagicLinkUrl)

   await dispatchTransactionalEmail({
      recipientEmail: magicLinkPayload.email,
      subject: "Your Better Auth Use Case magic sign-in link",
      htmlBody: `<p>Sign in without a password using the link below:</p><p><a href="${escapedMagicLinkUrl}">Sign in with magic link</a></p>`,
      textBody: `Sign in without a password using this link: ${safeMagicLinkUrl}`,
   })
}

/**
 * Dispatches an organization membership invitation email with an encoded accept URL.
 */
export async function sendOrganizationInvitationEmail(invitationPayload: {
   readonly id: string
   readonly email: string
   readonly inviter: { readonly user: { readonly name: string } }
   readonly organization: { readonly name: string }
}): Promise<void> {
   const rawInvitationUrl = `${ENV.BETTER_AUTH_URL}/organizations/accept-invitation/${encodeURIComponent(invitationPayload.id)}`
   const safeInvitationUrl = sanitizeEmailLinkUrl(rawInvitationUrl)
   const escapedInvitationUrl = escapeHtml(safeInvitationUrl)
   const escapedInviterName = escapeHtml(invitationPayload.inviter.user.name)
   const escapedOrganizationName = escapeHtml(invitationPayload.organization.name)

   await dispatchTransactionalEmail({
      recipientEmail: invitationPayload.email,
      subject: `You are invited to join ${invitationPayload.organization.name}`,
      htmlBody: `<p>${escapedInviterName} invited you to join <strong>${escapedOrganizationName}</strong>.</p><p><a href="${escapedInvitationUrl}">Accept invitation</a></p>`,
      textBody: `${invitationPayload.inviter.user.name} invited you to join ${invitationPayload.organization.name}: ${safeInvitationUrl}`,
   })
}
