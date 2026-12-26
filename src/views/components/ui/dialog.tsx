import { Dialog as BaseDialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import type { ReactNode } from "react"

/**
 * Props accepted by the accessible modal Dialog primitive backed by Base UI.
 */
export interface DialogProperties {
   readonly isOpen: boolean
   readonly onClose: () => void
   readonly title: string
   readonly description?: string
   readonly children?: ReactNode
   readonly footer?: ReactNode
}

/**
 * Minimalist accessible modal dialog built on `@base-ui/react/dialog`
 * (devl.dev / coss UI foundation) with built-in portal rendering, focus trap,
 * Escape dismissal, and backdrop handling.
 */
export function Dialog({
   isOpen,
   onClose,
   title,
   description,
   children,
   footer,
}: DialogProperties) {
   return (
      <BaseDialog.Root
         open={isOpen}
         onOpenChange={(nextOpen) => {
            if (!nextOpen) {
               onClose()
            }
         }}
      >
         <BaseDialog.Portal>
            <BaseDialog.Backdrop className="fixed inset-0 z-50 bg-ink-primary/35 backdrop-blur-xs transition-opacity" />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
               <BaseDialog.Popup className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-hairline bg-surface-elevated shadow-lg focus:outline-none">
                  <div className="flex shrink-0 items-start justify-between gap-4 border-b border-hairline px-6 py-4">
                     <div className="space-y-1">
                        <BaseDialog.Title className="text-base font-semibold tracking-tight text-ink-primary">
                           {title}
                        </BaseDialog.Title>
                        {description ? (
                           <BaseDialog.Description className="text-sm text-ink-secondary">
                              {description}
                           </BaseDialog.Description>
                        ) : null}
                     </div>

                     <BaseDialog.Close
                        aria-label="Close dialog"
                        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-ink-secondary transition-colors hover:bg-surface hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                     >
                        <X className="size-4" aria-hidden="true" />
                     </BaseDialog.Close>
                  </div>

                  {children ? <div className="overflow-y-auto px-6 py-5">{children}</div> : null}

                  {footer ? (
                     <div className="flex shrink-0 items-center justify-center gap-2 border-t border-hairline bg-surface/60 px-6 py-4">
                        {footer}
                     </div>
                  ) : null}
               </BaseDialog.Popup>
            </div>
         </BaseDialog.Portal>
      </BaseDialog.Root>
   )
}
