"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { Fingerprint, Plus, Trash2 } from "lucide-react"
import { betterAuthClient } from "@services/adapters/better-auth.client"
import {
   Alert,
   Badge,
   Button,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
   Input,
   Label,
} from "@views/components/ui"

/**
 * Presentation summary for a single enrolled WebAuthn passkey displayed in
 * account security settings.
 */
export interface EnrolledPasskeyItem {
   readonly id: string
   readonly name: string | null
   readonly deviceType: string
   readonly backedUp: boolean
   readonly createdAt: string | null
}

/**
 * Props accepted by the PasskeyEnrollmentCard settings component.
 */
export interface PasskeyEnrollmentCardProperties {
   readonly initialPasskeys?: readonly EnrolledPasskeyItem[]
}

/**
 * Normalizes a raw passkey record returned by Better Auth's passkey client
 * plugin into an immutable EnrolledPasskeyItem.
 */
function normalizePasskeyRecord(rawPasskey: {
   readonly id: string
   readonly name?: string | null
   readonly deviceType?: string
   readonly backedUp?: boolean
   readonly createdAt?: Date | string | null
}): EnrolledPasskeyItem {
   let formattedCreatedAt: string | null = null

   if (rawPasskey.createdAt instanceof Date) {
      formattedCreatedAt = rawPasskey.createdAt.toISOString()
   } else if (typeof rawPasskey.createdAt === "string") {
      formattedCreatedAt = rawPasskey.createdAt
   }

   return {
      id: rawPasskey.id,
      name: rawPasskey.name ?? null,
      deviceType: rawPasskey.deviceType ?? "singleDevice",
      backedUp: Boolean(rawPasskey.backedUp),
      createdAt: formattedCreatedAt,
   }
}

/**
 * Formats an ISO timestamp string into a concise human-readable calendar date.
 */
function formatPasskeyDate(isoDateString: string | null): string {
   if (!isoDateString) {
      return "Recently added"
   }

   const parsedDate = new Date(isoDateString)
   if (Number.isNaN(parsedDate.getTime())) {
      return isoDateString
   }

   return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
   }).format(parsedDate)
}

/**
 * Minimalist hairline card allowing authenticated users to enroll new WebAuthn
 * passkeys, inspect registered authenticators, and remove passkeys they no
 * longer trust.
 */
export function PasskeyEnrollmentCard({ initialPasskeys }: PasskeyEnrollmentCardProperties) {
   const [enrolledPasskeys, setEnrolledPasskeys] = useState<readonly EnrolledPasskeyItem[]>(
      initialPasskeys ?? []
   )
   const [isLoadingList, setIsLoadingList] = useState(initialPasskeys === undefined)
   const [passkeyLabel, setPasskeyLabel] = useState("")
   const [isAddingPasskey, setIsAddingPasskey] = useState(false)
   const [deletingPasskeyId, setDeletingPasskeyId] = useState<string | null>(null)
   const [statusMessage, setStatusMessage] = useState<string | null>(null)
   const [errorMessage, setErrorMessage] = useState<string | null>(null)

   const loadEnrolledPasskeys = useCallback(async () => {
      setIsLoadingList(true)

      try {
         const listResponse = await betterAuthClient.passkey.listUserPasskeys()

         if (listResponse?.error) {
            setErrorMessage(
               listResponse.error.message ?? "Unable to load your enrolled passkeys right now."
            )
            return
         }

         const passkeyRecords = Array.isArray(listResponse?.data) ? listResponse.data : []
         setEnrolledPasskeys(passkeyRecords.map(normalizePasskeyRecord))
      } catch (caughtError: unknown) {
         const fallbackMessage =
            caughtError instanceof Error
               ? caughtError.message
               : "Unable to load your enrolled passkeys."
         setErrorMessage(fallbackMessage)
      } finally {
         setIsLoadingList(false)
      }
   }, [])

   useEffect(() => {
      if (initialPasskeys === undefined) {
         void loadEnrolledPasskeys()
      }
   }, [initialPasskeys, loadEnrolledPasskeys])

   async function handleAddPasskey(submitEvent: FormEvent<HTMLFormElement>) {
      submitEvent.preventDefault()
      setErrorMessage(null)
      setStatusMessage(null)
      setIsAddingPasskey(true)

      const trimmedLabel = passkeyLabel.trim()

      try {
         const addResponse = await betterAuthClient.passkey.addPasskey({
            name: trimmedLabel.length > 0 ? trimmedLabel : undefined,
         })

         if (addResponse?.error) {
            setErrorMessage(
               addResponse.error.message ??
                  "Passkey registration was cancelled or failed. Please try again."
            )
            return
         }

         setPasskeyLabel("")
         setStatusMessage("Passkey registered. You can now use it for passwordless sign-in.")
         await loadEnrolledPasskeys()
      } catch (caughtError: unknown) {
         const fallbackMessage =
            caughtError instanceof Error
               ? caughtError.message
               : "Unable to register a passkey on this browser."
         setErrorMessage(fallbackMessage)
      } finally {
         setIsAddingPasskey(false)
      }
   }

   async function handleDeletePasskey(passkeyId: string) {
      setErrorMessage(null)
      setStatusMessage(null)
      setDeletingPasskeyId(passkeyId)

      try {
         const deleteResponse = await betterAuthClient.passkey.deletePasskey({
            id: passkeyId,
         })

         if (deleteResponse?.error) {
            setErrorMessage(
               deleteResponse.error.message ?? "Unable to remove the selected passkey."
            )
            return
         }

         setEnrolledPasskeys((previousPasskeys) =>
            previousPasskeys.filter((passkeyItem) => passkeyItem.id !== passkeyId)
         )
         setStatusMessage("Passkey removed from your account.")
      } catch (caughtError: unknown) {
         const fallbackMessage =
            caughtError instanceof Error
               ? caughtError.message
               : "Unable to remove the selected passkey."
         setErrorMessage(fallbackMessage)
      } finally {
         setDeletingPasskeyId(null)
      }
   }

   return (
      <Card>
         <CardHeader>
            <div className="flex items-center justify-between gap-3">
               <div className="flex items-center gap-2">
                  <Fingerprint className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <CardTitle>Passkeys</CardTitle>
               </div>
               <Badge variant={enrolledPasskeys.length > 0 ? "success" : "outline"}>
                  {enrolledPasskeys.length} enrolled
               </Badge>
            </div>
            <CardDescription>
               Register hardware security keys or platform authenticators (Touch ID, Face ID,
               Windows Hello) for phishing-resistant passwordless sign-in.
            </CardDescription>
         </CardHeader>

         <CardContent className="space-y-5">
            {statusMessage ? (
               <Alert tone="success" title="Passkey updated">
                  {statusMessage}
               </Alert>
            ) : null}

            {errorMessage ? (
               <Alert tone="error" title="Passkey action failed">
                  {errorMessage}
               </Alert>
            ) : null}

            <form onSubmit={handleAddPasskey} className="space-y-4">
               <div className="space-y-1.5">
                  <Label htmlFor="settings-passkey-label">Passkey label (optional)</Label>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                     <Input
                        id="settings-passkey-label"
                        type="text"
                        placeholder="MacBook Pro Touch ID"
                        maxLength={80}
                        value={passkeyLabel}
                        onChange={(changeEvent) => setPasskeyLabel(changeEvent.target.value)}
                        disabled={isAddingPasskey}
                     />
                     <Button
                        type="submit"
                        className="shrink-0"
                        isLoading={isAddingPasskey}
                        disabled={deletingPasskeyId !== null}
                     >
                        <Plus className="size-4 shrink-0" aria-hidden="true" />
                        <span>Add passkey</span>
                     </Button>
                  </div>
               </div>
            </form>

            <div className="border-t border-hairline pt-4">
               {isLoadingList ? (
                  <p className="text-sm text-ink-secondary" role="status">
                     Loading enrolled passkeys...
                  </p>
               ) : enrolledPasskeys.length === 0 ? (
                  <p className="text-sm text-ink-secondary">
                     No passkeys are registered yet. Add a passkey above to enable one-tap sign-in.
                  </p>
               ) : (
                  <ul className="space-y-3" aria-label="Enrolled passkeys">
                     {enrolledPasskeys.map((passkeyItem) => (
                        <li
                           key={passkeyItem.id}
                           className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-surface p-4"
                        >
                           <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                 <p className="text-sm font-medium text-ink-primary">
                                    {passkeyItem.name || "Unnamed passkey"}
                                 </p>
                                 <Badge variant="outline">{passkeyItem.deviceType}</Badge>
                                 {passkeyItem.backedUp ? (
                                    <Badge variant="success">Synced</Badge>
                                 ) : null}
                              </div>
                              <p className="text-xs text-ink-muted">
                                 Added {formatPasskeyDate(passkeyItem.createdAt)}
                              </p>
                           </div>

                           <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              isLoading={deletingPasskeyId === passkeyItem.id}
                              disabled={
                                 isAddingPasskey ||
                                 (deletingPasskeyId !== null &&
                                    deletingPasskeyId !== passkeyItem.id)
                              }
                              onClick={() => handleDeletePasskey(passkeyItem.id)}
                           >
                              <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
                              <span>Remove</span>
                           </Button>
                        </li>
                     ))}
                  </ul>
               )}
            </div>
         </CardContent>
      </Card>
   )
}
