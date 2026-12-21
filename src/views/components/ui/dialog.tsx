"use client"

import { useEffect, useId } from "react"
import type { MouseEvent, ReactNode } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"

/**
 * Props accepted by the accessible modal Dialog primitive.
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
 * Minimalist accessible modal dialog portaled directly to document.body so
 * ancestor backdrop-filter or transform rules never clip fixed full-viewport
 * positioning. Supports role="dialog", aria-modal="true", and Escape dismissal.
 */
export function Dialog({
   isOpen,
   onClose,
   title,
   description,
   children,
   footer,
}: DialogProperties) {
   const titleElementId = useId()
   const descriptionElementId = useId()

   useEffect(() => {
      if (!isOpen) {
         return
      }

      const handleWindowKeyDown = (keyboardEvent: globalThis.KeyboardEvent) => {
         if (keyboardEvent.key === "Escape") {
            keyboardEvent.preventDefault()
            onClose()
         }
      }

      window.addEventListener("keydown", handleWindowKeyDown)
      return () => {
         window.removeEventListener("keydown", handleWindowKeyDown)
      }
   }, [isOpen, onClose])

   if (!isOpen || typeof document === "undefined") {
      return null
   }

   const handleBackdropClick = (mouseEvent: MouseEvent<HTMLDivElement>) => {
      if (mouseEvent.target === mouseEvent.currentTarget) {
         onClose()
      }
   }

   return createPortal(
      <div
         onClick={handleBackdropClick}
         className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/35 p-4 backdrop-blur-xs"
      >
         <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleElementId}
            aria-describedby={description ? descriptionElementId : undefined}
            className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-hairline bg-surface-elevated shadow-lg"
         >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-hairline px-6 py-4">
               <div className="space-y-1">
                  <h2
                     id={titleElementId}
                     className="text-base font-semibold tracking-tight text-ink-primary"
                  >
                     {title}
                  </h2>
                  {description ? (
                     <p id={descriptionElementId} className="text-sm text-ink-secondary">
                        {description}
                     </p>
                  ) : null}
               </div>

               <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-ink-secondary transition-colors hover:bg-surface hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  <X className="size-4" aria-hidden="true" />
               </button>
            </div>

            {children ? <div className="overflow-y-auto px-6 py-5">{children}</div> : null}

            {footer ? (
               <div className="flex shrink-0 items-center justify-center gap-2 border-t border-hairline bg-surface/60 px-6 py-4">
                  {footer}
               </div>
            ) : null}
         </div>
      </div>,
      document.body
   )
}
