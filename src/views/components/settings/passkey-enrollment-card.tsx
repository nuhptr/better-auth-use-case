import { useState } from "react"
import { Fingerprint, Plus } from "lucide-react"
import {
   useAddPasskeyMutation,
   useDeletePasskeyMutation,
   usePasskeysQuery,
   type EnrolledPasskeyItem,
} from "@viewmodels/queries/passkey"
import { PasskeyItemRow } from "@views/components/settings/passkey-item-row"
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

export type { EnrolledPasskeyItem }

/**
 * Props accepted by the PasskeyEnrollmentCard settings component.
 */
export interface PasskeyEnrollmentCardProperties {
   readonly initialPasskeys?: readonly EnrolledPasskeyItem[]
}

/**
 * Minimalist hairline card backed by TanStack Query allowing authenticated
 * users to enroll, inspect, and remove WebAuthn passkeys.
 */
export function PasskeyEnrollmentCard({ initialPasskeys }: PasskeyEnrollmentCardProperties) {
   const [passkeyLabel, setPasskeyLabel] = useState("")
   const passkeysQuery = usePasskeysQuery(initialPasskeys)
   const addPasskeyMutation = useAddPasskeyMutation()
   const deletePasskeyMutation = useDeletePasskeyMutation()

   const enrolledPasskeys = passkeysQuery.data ?? []
   const deletingPasskeyId = deletePasskeyMutation.isPending
      ? deletePasskeyMutation.variables
      : null
   const errorMessage =
      addPasskeyMutation.error?.message ??
      deletePasskeyMutation.error?.message ??
      passkeysQuery.error?.message ??
      null
   const statusMessage = addPasskeyMutation.isSuccess
      ? "Passkey registered. You can now use it for passwordless sign-in."
      : deletePasskeyMutation.isSuccess
        ? "Passkey removed from your account."
        : null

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

            <form
               onSubmit={(submitEvent) => {
                  submitEvent.preventDefault()
                  deletePasskeyMutation.reset()
                  addPasskeyMutation.mutate(passkeyLabel, {
                     onSuccess: () => setPasskeyLabel(""),
                  })
               }}
               className="space-y-1.5"
            >
               <Label htmlFor="settings-passkey-label">Passkey label (optional)</Label>
               <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Input
                     id="settings-passkey-label"
                     type="text"
                     placeholder="MacBook Pro Touch ID"
                     maxLength={80}
                     value={passkeyLabel}
                     onChange={(changeEvent) => setPasskeyLabel(changeEvent.target.value)}
                     disabled={addPasskeyMutation.isPending}
                  />
                  <Button
                     type="submit"
                     className="shrink-0"
                     isLoading={addPasskeyMutation.isPending}
                     disabled={deletingPasskeyId !== null}
                  >
                     <Plus className="size-4 shrink-0" aria-hidden="true" />
                     <span>Add passkey</span>
                  </Button>
               </div>
            </form>

            <div className="border-t border-hairline pt-4">
               {passkeysQuery.isLoading ? (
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
                        <PasskeyItemRow
                           key={passkeyItem.id}
                           passkeyItem={passkeyItem}
                           isDeletingThisPasskey={deletingPasskeyId === passkeyItem.id}
                           isRemovalDisabled={
                              addPasskeyMutation.isPending ||
                              (deletingPasskeyId !== null && deletingPasskeyId !== passkeyItem.id)
                           }
                           onDeletePasskey={(passkeyId) => {
                              addPasskeyMutation.reset()
                              deletePasskeyMutation.mutate(passkeyId)
                           }}
                        />
                     ))}
                  </ul>
               )}
            </div>
         </CardContent>
      </Card>
   )
}
